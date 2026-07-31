import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LazyImage } from './LazyImage';
import { 
  ShieldCheck, 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Package, 
  ClipboardList, 
  AlertTriangle, 
  Plus, 
  Edit3, 
  Trash2, 
  UserPlus, 
  CheckCircle, 
  Eye, 
  Loader2, 
  Lock,
  LogOut,
  Layers,
  RefreshCw,
  X,
  ArrowLeft,
  Phone,
  PhoneCall,
  Upload,
  Image as ImageIcon,
  Sparkles,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Search,
  Bell,
  Settings,
  Truck,
  BarChart3,
  ArrowUpRight,
  CheckCircle2,
  Leaf,
  Sliders,
  Database,
  Menu,
  Activity,
  HardDrive,
  Download,
  Save,
  Building2,
  Mail,
  MapPin,
  Clock,
  MessageSquare
} from 'lucide-react';
import { Product, Order, AuditLog, AuthUser, OrderDetail, ContactSettings, CustomerInquiry } from '../types.js';

function ProductDescriptionSpec({ text }: { text?: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const content = text && text.trim() ? text.trim() : 'No detailed specifications or packaging notes recorded.';
  const isLong = content.length > 65 || content.includes('\n');

  return (
    <div className="mt-1">
      <p 
        className={`text-[11px] text-slate-600 leading-relaxed font-sans ${
          isExpanded ? '' : 'line-clamp-3'
        } break-words whitespace-pre-line max-w-xs sm:max-w-md`}
      >
        {content}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="mt-1 text-[10px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100/80 px-2 py-0.5 rounded-lg border border-amber-200/80 transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          <span>{isExpanded ? 'Show Less' : 'Read More Specs'}</span>
          {isExpanded ? <ChevronUp className="w-3 h-3 text-amber-600" /> : <ChevronDown className="w-3 h-3 text-amber-600" />}
        </button>
      )}
    </div>
  );
}

interface AdminPortalProps {
  admin: AuthUser | null;
  adminToken: string | null;
  onLoginAdmin: (token: string, user: AuthUser) => void;
  onLogoutAdmin: () => void;
  onCloseDrawer?: () => void;
  onExitToStorefront?: () => void;
  onContactSettingsUpdated?: (settings: ContactSettings) => void;
}

export default function AdminPortal({
  admin,
  adminToken,
  onLoginAdmin,
  onLogoutAdmin,
  onCloseDrawer,
  onExitToStorefront,
  onContactSettingsUpdated
}: AdminPortalProps) {
  // Login form
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState<boolean>(false);

  // Administrative views configuration
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'products' | 'orders' | 'inquiries' | 'logs' | 'settings'>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const getAuthToken = () => adminToken || localStorage.getItem('hb_admin_token') || '';

  // Inquiries panel state
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Overview metrics state
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);

  // Database Governance & Storage State
  const [dbHealth, setDbHealth] = useState<{
    status: string;
    latencyMs: number;
    provider: string;
    storageUsedMb: string;
    timestamp: string;
  } | null>(null);
  const [healthChecking, setHealthChecking] = useState<boolean>(false);
  const [dbControlMsg, setDbControlMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Contact Information Management State
  const [contactPhone, setContactPhone] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactAddress, setContactAddress] = useState<string>('');
  const [contactHours, setContactHours] = useState<string>('');
  const [contactWhatsapp, setContactWhatsapp] = useState<string>('');
  const [savingContact, setSavingContact] = useState<boolean>(false);
  const [contactMsg, setContactMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // CRUD products state
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState<boolean>(false);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState<boolean>(false);

  // Form fields
  const [prodName, setProdName] = useState<string>('');
  const [prodCategory, setProdCategory] = useState<string>('Vegetables');
  const [prodDescription, setProdDescription] = useState<string>('');
  const [prodPrice, setProdPrice] = useState<number | string>('');
  const [prodStock, setProdStock] = useState<number | string>('');
  const [prodImageUrl, setProdImageUrl] = useState<string>('');

  // Orders panel state
  const [orders, setOrders] = useState<(Order & { customer_name?: string })[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(false);
  const [viewingOrderDetails, setViewingOrderDetails] = useState<any | null>(null);

  // Admin cancellation reason modal state
  const [adminCancelModalOrder, setAdminCancelModalOrder] = useState<Order | null>(null);
  const [adminCancellationReason, setAdminCancellationReason] = useState<string>('');
  const [isSubmittingAdminCancel, setIsSubmittingAdminCancel] = useState<boolean>(false);

  // Search & filter admin side
  const [filterQuery, setFilterQuery] = useState<string>('');

  // Load Contact Settings from Server
  const loadContactSettings = async () => {
    try {
      const res = await fetch('/api/contact-settings');
      if (res.ok) {
        const data = await res.json();
        setContactPhone(data.phone || '');
        setContactEmail(data.email || '');
        setContactAddress(data.address || '');
        setContactHours(data.hours || '');
        setContactWhatsapp(data.whatsapp || '');
      }
    } catch (err) {
      console.error("Error loading contact settings", err);
    }
  };

  // Perform Live Health Check Query
  const checkDbHealth = async (isManual: boolean = false) => {
    if (!adminToken) return;
    try {
      setHealthChecking(true);
      const res = await fetch(`/api/admin/db/health${isManual ? '?manual=true' : ''}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDbHealth(data);
        if (isManual) {
          setDbControlMsg({
            type: 'success',
            text: `Database Connection Tested! Status: ${data.status} (Response Latency: ${data.latencyMs}ms).`
          });
          loadStats();
        }
      } else {
        setDbHealth({
          status: 'Connection Failed',
          latencyMs: 999,
          provider: 'JSON Database Storage (db.json)',
          storageUsedMb: '0.00 MB / 500 MB',
          timestamp: new Date().toISOString()
        });
      }
    } catch (err) {
      setDbHealth({
        status: 'Connection Failed',
        latencyMs: 999,
        provider: 'JSON Database Storage (db.json)',
        storageUsedMb: '0.00 MB / 500 MB',
        timestamp: new Date().toISOString()
      });
    } finally {
      setHealthChecking(false);
    }
  };

  // Database Control Actions
  const handleFlushCache = async () => {
    if (!adminToken) return;
    try {
      setDbControlMsg(null);
      const res = await fetch('/api/admin/db/flush-cache', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to flush cache.');
      setDbControlMsg({ type: 'success', text: data.message || 'Cache flushed successfully!' });
      checkDbHealth(false);
      loadStats();
    } catch (err: any) {
      setDbControlMsg({ type: 'error', text: err.message || 'Error flushing cache.' });
    }
  };

  const handleSeedSampleData = async () => {
    if (!adminToken) return;
    try {
      setDbControlMsg(null);
      const res = await fetch('/api/admin/db/seed-sample-data', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to seed sample data.');
      setDbControlMsg({ type: 'success', text: data.message || 'Sample dataset seeded successfully!' });
      loadProducts();
      loadStats();
    } catch (err: any) {
      setDbControlMsg({ type: 'error', text: err.message || 'Error seeding data.' });
    }
  };

  const handleExportBackup = async () => {
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/db/export-backup', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (!res.ok) throw new Error('Backup download failed.');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hamrobari_database_backup_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setDbControlMsg({ type: 'success', text: 'Database backup file exported successfully!' });
      loadStats();
    } catch (err: any) {
      setDbControlMsg({ type: 'error', text: err.message || 'Export failed.' });
    }
  };

  const handleSaveContactSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    try {
      setSavingContact(true);
      setContactMsg(null);
      const res = await fetch('/api/admin/contact-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          phone: contactPhone,
          email: contactEmail,
          address: contactAddress,
          hours: contactHours,
          whatsapp: contactWhatsapp
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update contact settings.');
      setContactMsg({ type: 'success', text: 'Store & Contact Information saved successfully! Changes are live across customer views.' });
      loadStats();
      if (onContactSettingsUpdated) onContactSettingsUpdated(data.settings);
    } catch (err: any) {
      setContactMsg({ type: 'error', text: err.message || 'Failed to save contact settings.' });
    } finally {
      setSavingContact(false);
    }
  };

  useEffect(() => {
    loadContactSettings();
  }, []);

  useEffect(() => {
    if (adminToken) {
      loadStats();
      loadProducts();
      loadOrders();
      loadInquiries();
      checkDbHealth(false);

      // Automated 30-second ping interval for database health
      const interval = setInterval(() => {
        checkDbHealth(false);
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [adminToken, activeSubTab]);

  // LOGIN FUNCTION
  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setLoginError("Please provide username and password.");
      return;
    }

    try {
      setLoggingIn(true);
      setLoginError(null);

      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Direct credentials login failed.');

      onLoginAdmin(data.token, data.user);
    } catch (err: any) {
      console.error(err);
      setLoginError(err.message || 'Incorrect credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  // FETCH STATS
  const loadStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.status === 401 || res.status === 403) {
        onLogoutAdmin();
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Could not pull admin dashboard metrics (Status ${res.status}).`);
      }
      const data = await res.json();
      setStats(data);
    } catch (err: any) {
      console.error("loadStats error:", err);
    } finally {
      setLoadingStats(false);
    }
  };

  // FETCH PRODUCTS
  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Catalog loading query error.');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error("loadProducts error:", err);
    } finally {
      setLoadingProducts(false);
    }
  };

  // FETCH ORDERS
  const loadOrders = async () => {
    try {
      setLoadingOrders(true);
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.status === 401 || res.status === 403) {
        onLogoutAdmin();
        return;
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Order dispatches loading error (Status ${res.status}).`);
      }
      const data = await res.json();
      setOrders(data);
    } catch (err: any) {
      console.error("loadOrders error:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  // MANAGE PRODUCTS INSERT/UPDATE
  const openProductCreate = () => {
    setActiveSubTab('products');
    setEditingProduct(null);
    setProdName('');
    setProdCategory('Vegetables');
    setProdDescription('');
    setProdPrice(100);
    setProdStock(50);
    setProdImageUrl('');
    setShowProductForm(true);

    setTimeout(() => {
      const el = document.getElementById('crud-product-form-box');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  const openProductUpdate = (p: Product) => {
    setActiveSubTab('products');
    setEditingProduct(p);
    setProdName(p.name || '');
    setProdCategory(p.category || 'Vegetables');
    setProdDescription(p.description || '');
    setProdPrice(p.price !== undefined ? p.price : 100);
    setProdStock(p.stock_quantity !== undefined ? p.stock_quantity : 0);
    setProdImageUrl(p.image_url || '');
    setShowProductForm(true);

    setTimeout(() => {
      const el = document.getElementById('crud-product-form-box');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodCategory || prodPrice === '' || prodStock === '') {
      alert("Please check required variables.");
      return;
    }

    const numPrice = typeof prodPrice === 'number' ? prodPrice : parseFloat(prodPrice) || 0;
    const numStock = typeof prodStock === 'number' ? prodStock : parseInt(prodStock, 10) || 0;

    const payload = {
      name: prodName,
      category: prodCategory,
      description: prodDescription,
      price: numPrice,
      stock_quantity: numStock,
      image_url: prodImageUrl.trim()
    };

    try {
      const url = editingProduct 
        ? `/api/admin/products/${editingProduct.product_id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit product data.');

      setShowProductForm(false);
      loadProducts();
      loadStats();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    }
  };

  const handleDeleteProduct = (p: Product) => {
    setDeletingProduct(p);
  };

  const confirmDeleteProduct = async () => {
    if (!deletingProduct) return;

    try {
      setIsDeletingProduct(true);
      const res = await fetch(`/api/admin/products/${deletingProduct.product_id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Direct product deletion failed.');
      }
      setDeletingProduct(null);
      loadProducts();
      loadStats();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    } finally {
      setIsDeletingProduct(false);
    }
  };

  // CHANGE STATUS OF REGISTERED ORDERS
  const handleUpdateOrderStatus = async (orderId: number, status: string, cancellationReason?: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status, cancellation_reason: cancellationReason })
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'State modifier failed.');
      }

      loadOrders();
      loadStats();
      if (viewingOrderDetails && viewingOrderDetails.order.order_id === orderId) {
        inspectSpecificOrder(orderId);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    }
  };

  const onStatusSelectChange = (order: Order, newStatus: string) => {
    if (order.status === 'cancelled') {
      alert(`Order #${order.order_id} is already cancelled (${order.cancelled_by === 'customer' ? 'by customer' : 'previously'}) and its status is locked.`);
      return;
    }

    if (newStatus === 'cancelled') {
      setAdminCancelModalOrder(order);
      setAdminCancellationReason('');
    } else {
      handleUpdateOrderStatus(order.order_id, newStatus);
    }
  };

  const confirmAdminCancellation = async () => {
    if (!adminCancelModalOrder) return;
    if (!adminCancellationReason.trim()) {
      alert("Please specify why you are cancelling this order.");
      return;
    }

    try {
      setIsSubmittingAdminCancel(true);
      await handleUpdateOrderStatus(adminCancelModalOrder.order_id, 'cancelled', adminCancellationReason.trim());
      setAdminCancelModalOrder(null);
      setAdminCancellationReason('');
    } finally {
      setIsSubmittingAdminCancel(false);
    }
  };

  // VIEW ORDER SPECS IN MODAL
  const inspectSpecificOrder = async (orderId: number) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (!res.ok) throw new Error('Order lines retrieval failed.');
      const data = await res.json();
      setViewingOrderDetails(data);
    } catch (err) {
      console.error(err);
    }
  };

  // CUSTOMER INQUIRIES HANDLERS
  const loadInquiries = async () => {
    if (!adminToken) return;
    try {
      setLoadingInquiries(true);
      const res = await fetch('/api/admin/inquiries', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setInquiries(data);
      }
    } catch (err) {
      console.error("Error loading inquiries:", err);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleToggleInquiryStatus = async (inquiryId: number, currentStatus: 'unread' | 'read') => {
    const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiryId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setInquiries(prev => prev.map(i => i.inquiry_id === inquiryId ? { ...i, status: newStatus } : i));
        showToast(`Inquiry marked as ${newStatus}.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteInquiry = async (inquiryId: number) => {
    if (!confirm("Are you sure you want to delete this customer inquiry?")) return;
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiryId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.ok) {
        setInquiries(prev => prev.filter(i => i.inquiry_id !== inquiryId));
        showToast("Customer inquiry deleted successfully.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // RESET LOCAL STORAGE & APP STATE HANDLER
  const handleResetAppState = async () => {
    if (!confirm("CRITICAL RESET CONFIRMATION:\nAre you sure you wish to clear local application cache and reset registered accounts, orders, products, and inquiries to zero (0)?")) return;
    try {
      const res = await fetch('/api/admin/db/reset', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset application data.');

      // Clear localStorage while preserving admin session token & user
      const savedToken = localStorage.getItem('hb_admin_token');
      const savedUser = localStorage.getItem('hb_admin_user');
      localStorage.clear();
      if (savedToken) localStorage.setItem('hb_admin_token', savedToken);
      if (savedUser) localStorage.setItem('hb_admin_user', savedUser);

      setDbControlMsg({ type: 'success', text: "Local application cache and registered accounts cleared." });
      showToast("Local application cache and registered accounts cleared.");
      loadProducts();
      loadOrders();
      loadInquiries();
      loadStats();
    } catch (err: any) {
      console.error(err);
      setDbControlMsg({ type: 'error', text: err.message || 'Error resetting app state.' });
    }
  };

  // CLEAR AUDIT LOGS (ADMIN ONLY STRICT PRIVILEGE)
  const [auditSearchQuery, setAuditSearchQuery] = useState<string>('');

  const handleDeleteAuditLog = async (logId: number) => {
    try {
      const res = await fetch(`/api/admin/audit-logs/${logId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.ok) {
        setStats((prev: any) => {
          if (!prev || !prev.auditLogs) return prev;
          return {
            ...prev,
            auditLogs: prev.auditLogs.filter((l: AuditLog) => l.log_id !== logId)
          };
        });
        showToast(`Audit log #${logId} deleted successfully.`);
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to delete log entry.");
      }
    } catch (err: any) {
      console.error("Error deleting audit log:", err);
    }
  };

  const handleClearAuditLogs = async () => {
    if (!confirm("CRITICAL INTERVENTIONS ALERT:\nAre you sure you wish to permanently empty chronological activity audit database files? This action requires ROOT ADMIN roles.")) return;

    try {
      // Optimistically animate exit for all rows
      setStats((prev: any) => prev ? { ...prev, auditLogs: [] } : prev);

      const res = await fetch('/api/admin/audit-logs', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Clearing clearance error. Staff privileges barred.');
      
      showToast(data.message || "Audit logs cleared successfully.");
      loadStats();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
      loadStats();
    }
  };

  // ==========================================
  // VIEW: AUTH WRAPPER (LOGIN FORM FOR STAFFS)
  // ==========================================
  if (!adminToken || !admin) {
    return (
      <div className="py-2 space-y-4" id="admin-unconnected-session">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm relative overflow-hidden">
          {/* Top amber accent line */}
          <div className="absolute top-0 inset-x-0 h-1 bg-amber-500"></div>

          <div className="text-center space-y-2 mb-6 pt-1">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 mx-auto shadow-2xs">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg text-slate-900 tracking-tight">Hamro Bari Admin</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Authorized access for inventory and system governance.
              </p>
            </div>
          </div>

          {loginError && (
            <div className="p-3 bg-rose-50 border border-rose-200/60 rounded-xl text-xs text-rose-700 leading-relaxed text-center font-medium mb-4 animate-shake">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="space-y-3.5">
            <div>
              <label className="text-xs text-slate-700 font-semibold block mb-1">
                Admin Email or Username *
              </label>
              <input
                type="text"
                placeholder="Username or email address"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-700 text-slate-800 font-medium transition-all"
              />
              <p className="text-xs text-slate-500 mt-1 font-sans font-normal">
                Authorized store administrator username or official email address.
              </p>
            </div>

            <div>
              <label className="text-xs text-slate-700 font-semibold block mb-1">
                Master Password *
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-700 text-slate-800 font-medium transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
              id="admin-login-submit"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-200" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Log In to Admin Suite</span>
                </>
              )}
            </button>
          </form>

          {/* One-click test credentials fill */}
          <div className="mt-6 pt-4 border-t border-slate-100 space-y-2">
            <span className="text-[10px] text-slate-400 font-medium block text-center">
              Quick Test Accounts (Click to auto-fill):
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setUsername('adminUser');
                  setPassword('admin123');
                }}
                className="p-2 border border-amber-200/80 bg-amber-50/50 hover:bg-amber-100/60 rounded-xl text-left transition-colors cursor-pointer"
              >
                <p className="text-amber-800 font-bold text-[11px] flex items-center justify-between">
                  <span>Root Admin</span>
                  <span className="text-[9px] bg-amber-200/60 px-1 rounded text-amber-900">Fill</span>
                </p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">adminUser</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUsername('staffMember');
                  setPassword('admin123');
                }}
                className="p-2 border border-slate-200/80 bg-slate-50 hover:bg-slate-100 rounded-xl text-left transition-colors cursor-pointer"
              >
                <p className="text-slate-700 font-bold text-[11px] flex items-center justify-between">
                  <span>Staff Role</span>
                  <span className="text-[9px] bg-slate-200 px-1 rounded text-slate-700">Fill</span>
                </p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">staffMember</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: MAIN LOGGED-IN ADMINISTRATIVE VIEW
  // ==========================================
  const adminEmailOrUsername = admin?.email || admin?.username_or_email || 'adminUser';
  const adminDisplayHandle = adminEmailOrUsername.includes('@') ? adminEmailOrUsername : `@${adminEmailOrUsername}`;
  const adminUserDisplay = admin?.name || adminDisplayHandle;
  const totalCancelledCount = orders.filter(o => o.status === 'cancelled').length;

  return (
    <div id="admin-suite-dashboard" className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col md:flex-row font-sans w-full">
      
      {/* Mobile Top Navbar (Visible on Mobile Only) */}
      <div className="md:hidden bg-[#133E2B] text-white p-4 flex items-center justify-between border-b border-emerald-900/50 sticky top-0 z-40">
        <div 
          onClick={() => {
            if (onExitToStorefront) onExitToStorefront();
            else if (onCloseDrawer) onCloseDrawer();
          }}
          className="flex items-center gap-2.5 cursor-pointer"
          title="Return to Storefront"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 font-bold">
            <Leaf className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-sm text-white leading-none">Hamro Bari</h2>
            <span className="text-[10px] text-emerald-300/80 font-mono">Admin Suite</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 bg-emerald-900/60 border border-emerald-700/50 rounded-xl text-emerald-200 hover:text-white cursor-pointer"
            title="Toggle Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 1. DEDICATED ADMIN SIDEBAR (Width: 260px / w-[260px]) */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50 w-[260px] bg-[#133E2B] text-slate-200 flex flex-col justify-between border-r border-emerald-900/40 shadow-xl md:shadow-none transition-transform duration-300 ease-in-out shrink-0 min-h-screen
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div>
          {/* Sidebar Header Brand */}
          <div className="p-5 border-b border-emerald-900/60 flex items-center justify-between">
            <div 
              onClick={() => {
                if (onExitToStorefront) onExitToStorefront();
                else if (onCloseDrawer) onCloseDrawer();
              }}
              className="flex items-center gap-3 cursor-pointer group"
              title="Return to main customer storefront"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 border border-emerald-400/40 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-display font-extrabold text-base text-white tracking-tight leading-snug group-hover:text-emerald-300 transition-colors">
                  Hamro Bari
                </h1>
                <p className="text-[10px] text-emerald-300 font-mono uppercase tracking-wider">Enterprise Suite</p>
              </div>
            </div>

            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="md:hidden p-1.5 text-emerald-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 mt-2">
            <p className="px-3 text-[10px] font-mono uppercase tracking-wider font-semibold text-emerald-400/70 mb-2">Main Controls</p>

            <button
              onClick={() => { setActiveSubTab('overview'); setMobileSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeSubTab === 'overview'
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-xs'
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <BarChart3 className={`w-4 h-4 ${activeSubTab === 'overview' ? 'text-emerald-400' : 'text-emerald-300/60'}`} />
                <span>📊 Analytics Overview</span>
              </div>
              {activeSubTab === 'overview' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
            </button>

            <button
              onClick={() => { setActiveSubTab('products'); setMobileSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeSubTab === 'products'
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-xs'
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <Package className={`w-4 h-4 ${activeSubTab === 'products' ? 'text-emerald-400' : 'text-emerald-300/60'}`} />
                <span>📦 Inventory Management</span>
              </div>
              {products.length > 0 && (
                <span className="text-[10px] font-mono bg-emerald-900/80 border border-emerald-700/60 px-1.5 py-0.2 rounded text-emerald-200">
                  {products.length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveSubTab('orders'); setMobileSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeSubTab === 'orders'
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-xs'
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <Truck className={`w-4 h-4 ${activeSubTab === 'orders' ? 'text-emerald-400' : 'text-emerald-300/60'}`} />
                <span>🚚 Order Dispatches</span>
              </div>
              {orders.length > 0 && (
                <span className="text-[10px] font-mono bg-emerald-900/80 border border-emerald-700/60 px-1.5 py-0.2 rounded text-emerald-200">
                  {orders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveSubTab('inquiries'); setMobileSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeSubTab === 'inquiries'
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-xs'
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-900/40'
              }`}
              id="admin-sidebar-inquiries-tab"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className={`w-4 h-4 ${activeSubTab === 'inquiries' ? 'text-emerald-400' : 'text-emerald-300/60'}`} />
                <span>✉️ Customer Inquiries</span>
              </div>
              {inquiries.filter(i => i.status === 'unread').length > 0 ? (
                <span className="text-[10px] font-mono bg-rose-600 border border-rose-400 text-white font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                  {inquiries.filter(i => i.status === 'unread').length}
                </span>
              ) : inquiries.length > 0 ? (
                <span className="text-[10px] font-mono bg-emerald-900/80 border border-emerald-700/60 px-1.5 py-0.2 rounded text-emerald-200">
                  {inquiries.length}
                </span>
              ) : null}
            </button>

            <button
              onClick={() => { setActiveSubTab('logs'); setMobileSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeSubTab === 'logs'
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-xs'
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className={`w-4 h-4 ${activeSubTab === 'logs' ? 'text-emerald-400' : 'text-emerald-300/60'}`} />
                <span>🔒 Audit Logs</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveSubTab('settings'); setMobileSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeSubTab === 'settings'
                  ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-xs'
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-900/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings className={`w-4 h-4 ${activeSubTab === 'settings' ? 'text-emerald-400' : 'text-emerald-300/60'}`} />
                <span>⚙️ System Settings</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-emerald-900/60 space-y-3 bg-[#0e3122]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/40 border border-emerald-400/40 text-emerald-200 flex items-center justify-center font-extrabold text-sm shrink-0">
              {(admin?.name || admin?.username_or_email || 'A')[0].toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-bold text-xs text-white block truncate">{adminUserDisplay}</span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-emerald-300 font-mono uppercase tracking-wider">
                  {admin.role === 'admin' ? 'Root Admin' : 'Staff'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onLogoutAdmin}
            className="w-full py-2 bg-emerald-900/50 hover:bg-rose-900/50 border border-emerald-700/50 hover:border-rose-700/50 text-emerald-200 hover:text-rose-200 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="admin-sidebar-logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen bg-[#FAFAFA]">
        
        {/* TOP HEADER BAR */}
        <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile Sidebar Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100 transition-colors cursor-pointer shrink-0 active:scale-95 touch-manipulation"
              title="Open Navigation Menu"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-emerald-700" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 mb-0.5">
                <span>Admin</span>
                <span>/</span>
                <span className="text-emerald-700 font-semibold capitalize truncate">
                  {activeSubTab === 'products' ? 'inventory' : activeSubTab}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-base sm:text-xl text-slate-900 tracking-tight truncate">
                {activeSubTab === 'overview' && 'Analytics Overview'}
                {activeSubTab === 'products' && 'Inventory Management'}
                {activeSubTab === 'orders' && 'Order Dispatches'}
                {activeSubTab === 'inquiries' && 'Customer Inquiries'}
                {activeSubTab === 'logs' && 'Audit Logs'}
                {activeSubTab === 'settings' && 'System Settings'}
              </h2>
            </div>
          </div>

          {/* Right Header Action Items */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Search Input Bar */}
            <div className="relative hidden md:block">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white transition-all w-40 focus:w-56 text-slate-800"
              />
            </div>

            {/* Notification Bell */}
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 relative hover:bg-slate-100 cursor-pointer transition-colors">
              <Bell className="w-4 h-4 text-slate-600" />
              {stats?.inventoryWarnings?.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full ring-2 ring-white" />
              )}
            </div>

            {/* Admin User Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-mono">{adminDisplayHandle}</span>
            </div>

            {/* Prominent "Exit to Storefront" Button */}
            <button
              onClick={() => {
                if (onExitToStorefront) {
                  onExitToStorefront();
                } else if (onCloseDrawer) {
                  onCloseDrawer();
                } else {
                  const logo = document.getElementById('brand-logo-container');
                  if (logo) logo.click();
                }
              }}
              className="px-2.5 sm:px-3.5 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs shrink-0 touch-manipulation"
              id="admin-exit-storefront"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Exit to Storefront</span>
              <span className="sm:hidden text-[11px]">Store</span>
            </button>
          </div>
        </header>

        {/* MOBILE HORIZONTAL SUBTAB SCROLLER */}
        <div className="md:hidden bg-white border-b border-slate-200/80 px-3 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none sticky top-[57px] z-20 shadow-2xs touch-manipulation">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'products', label: 'Inventory', icon: Package, badge: products.length },
            { id: 'orders', label: 'Dispatches', icon: Truck, badge: orders.length },
            { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, badge: inquiries.filter(i => i.status === 'unread').length, alert: inquiries.filter(i => i.status === 'unread').length > 0 },
            { id: 'logs', label: 'Logs', icon: ShieldCheck },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeSubTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSubTab(item.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all active:scale-95 touch-manipulation cursor-pointer ${
                  isActive
                    ? 'bg-[#1E5631] text-white shadow-2xs'
                    : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-300' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    item.alert
                      ? 'bg-rose-500 text-white font-extrabold animate-pulse'
                      : isActive
                      ? 'bg-emerald-800 text-emerald-100'
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* DASHBOARD PAGE CONTAINER */}
        <div className="p-3.5 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 flex-1">
          
          {/* ==========================================
              SUBTAB 1: ANALYTICS OVERVIEW
              ========================================== */}
          {activeSubTab === 'overview' && (
            <div className="space-y-8 animate-fade-in" id="admin-subview-overview">
              {loadingStats ? (
                <div className="flex flex-col items-center justify-center py-24 space-y-3">
                  <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
                  <p className="text-xs text-slate-400 font-semibold font-display">Loading analytics metrics...</p>
                </div>
              ) : !stats ? (
                <div className="p-8 bg-amber-50/40 border border-amber-200/60 rounded-2xl text-center space-y-3">
                  <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">Unable to load analytics metrics.</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">Click below to retry loading the analytics data or verify system status.</p>
                  <button 
                    onClick={loadStats} 
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Loading Metrics</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* KPI Metrics Grid (3-Card Flat Modern Layout) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Card 1: Direct Sales */}
                    <div className="bg-white border border-slate-200/80 p-5 rounded-xl flex flex-col justify-between space-y-3 hover:border-slate-300 transition-all">
                      <div className="flex justify-between items-start">
                        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Direct Sales</span>
                        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="text-2xl font-bold text-slate-900 font-mono">
                            NPR {(stats?.metrics?.totalSales ?? 0).toLocaleString()}
                          </h4>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            <ArrowUpRight className="w-3 h-3" />
                            Live
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium mt-1">Excludes cancelled orders</p>
                      </div>
                    </div>

                    {/* Card 2: Orders */}
                    <div className="bg-white border border-slate-200/80 p-5 rounded-xl flex flex-col justify-between space-y-3 hover:border-slate-300 transition-all">
                      <div className="flex justify-between items-start">
                        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Orders</span>
                        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                          <ClipboardList className="w-4 h-4 text-emerald-600" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="text-2xl font-bold text-slate-900 font-mono">
                              {stats?.metrics?.totalOrdersCount ?? orders.length} Orders
                            </h4>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                              Active
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-2">
                            <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                              {stats?.metrics?.pendingOrdersCount ?? orders.filter(o => o.status === 'pending').length} Pending
                            </span>
                            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                              {stats?.metrics?.completedOrdersCount ?? orders.filter(o => o.status === 'completed').length} Completed
                            </span>
                            <span className="text-[10px] font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                              {totalCancelledCount} Cancelled
                            </span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                          <span>Registered Customers:</span>
                          <span className="font-mono font-bold text-slate-800">
                            {stats?.metrics?.registeredUsersCount ?? 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Products */}
                    <div 
                      onClick={() => setActiveSubTab('products')}
                      className="bg-white border border-slate-200/80 p-5 rounded-xl flex flex-col justify-between space-y-3 hover:border-emerald-300 transition-all cursor-pointer group"
                      title="Click to manage catalog items"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Active Products</span>
                        <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 group-hover:scale-105 transition-transform">
                          <Leaf className="w-4 h-4 text-emerald-600" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-baseline justify-between">
                          <h4 className="text-2xl font-bold text-slate-900 font-mono group-hover:text-emerald-700 transition-colors">
                            {stats?.metrics?.activeProductsCount ?? products.length} Products
                          </h4>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Live
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium mt-1">
                          {stats?.inventoryWarnings?.length ?? 0} Low Stock Alerts
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Charts & Operational Widgets Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Left Column (Sales Analytics): Sales Revenue Trend */}
                    <div className="bg-white border border-slate-200/80 p-6 rounded-xl lg:col-span-2 space-y-4 shadow-xs">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <h4 className="font-display font-bold text-base text-slate-900">
                            Sales Revenue Trend
                          </h4>
                          <p className="text-xs text-slate-400 font-medium mt-0.5">Platform Sales Timeline & Daily Revenue Distribution</p>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg font-mono">
                          NPR / Day
                        </span>
                      </div>

                      {/* Bar Chart Visualization */}
                      <div className="h-52 w-full relative pt-4">
                        {stats.salesTrend && stats.salesTrend.length > 0 ? (
                          <div className="w-full h-full flex flex-col justify-between">
                            <div className="flex-1 flex items-end justify-between px-2 pb-2 border-b border-slate-200 gap-3 h-36">
                              {stats.salesTrend.map((t: any, idx: number) => {
                                const maxVal = Math.max(...stats.salesTrend.map((st: any) => st.revenue)) || 1000;
                                const heightPct = Math.max(12, (t.revenue / maxVal) * 100);
                                return (
                                  <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                                    {/* Hover Tooltip in NPR */}
                                    <div className="absolute -top-8 opacity-0 group-hover:opacity-100 bg-slate-900 text-[10px] font-mono text-white px-2.5 py-1 rounded-lg pointer-events-none transition-opacity scale-95 origin-bottom z-20 whitespace-nowrap shadow-md">
                                      NPR {t.revenue.toLocaleString()}
                                    </div>
                                    <div 
                                      style={{ height: `${heightPct}%` }}
                                      className="w-full bg-gradient-to-t from-emerald-700 to-emerald-500 hover:from-emerald-600 hover:to-emerald-400 rounded-t-lg transition-all duration-300 cursor-pointer shadow-xs"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                            {/* Axis Labels */}
                            <div className="flex justify-between px-1 text-[10px] text-slate-400 font-mono font-medium mt-2">
                              {stats.salesTrend.map((t: any, idx: number) => (
                                <span key={idx} className="truncate max-w-[60px]">
                                  {t.date.slice(5)}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-400 text-xs italic">
                            Waiting for recorded transactions to plot trend curves...
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Column (Inventory & Alerts Widget): Stock Control Guards */}
                    <div className="bg-white border border-slate-200/80 p-6 rounded-xl space-y-4 shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <h4 className="font-display font-bold text-base text-slate-900 flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-emerald-600" />
                            <span>Stock Control Guards</span>
                          </h4>
                        </div>
                        <p className="text-xs text-slate-400 font-medium mt-2">Low stock warning threshold (Below 15 units)</p>
                      </div>

                      {/* Stock Status Indicator */}
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                        {stats.inventoryWarnings.length === 0 ? (
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-emerald-900">Inventory Safe</p>
                              <p className="text-[10px] text-emerald-700 font-medium">0 Low Stock Warnings</p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                              <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-amber-900">Stock Warnings Active</p>
                              <p className="text-[10px] text-amber-700 font-medium">{stats.inventoryWarnings.length} items require restock</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quick-action list showing Recent Orders Requiring Dispatch */}
                      <div className="space-y-2 pt-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block">
                          Recent Orders Requiring Dispatch
                        </span>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                          {orders.filter(o => o.status === 'pending' || o.status === 'processing').slice(0, 3).map((ord) => (
                            <div 
                              key={ord.order_id} 
                              onClick={() => inspectSpecificOrder(ord.order_id)}
                              className="p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl flex items-center justify-between cursor-pointer transition-colors text-xs"
                            >
                              <div>
                                <span className="font-bold text-slate-900 block font-mono">Order #{ord.order_id}</span>
                                <span className="text-[10px] text-slate-500 font-medium">{ord.customer_name}</span>
                              </div>
                              <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md">
                                {ord.status}
                              </span>
                            </div>
                          ))}
                          {orders.filter(o => o.status === 'pending' || o.status === 'processing').length === 0 && (
                            <p className="text-xs text-slate-400 italic text-center py-3">All dispatch orders are up to date.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==========================================
              SUBTAB 5: SYSTEM SETTINGS VIEW
              ========================================== */}
          {activeSubTab === 'settings' && (
            <div className="space-y-6 animate-fade-in" id="admin-subview-settings">
              <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display font-bold text-lg text-slate-900">System Governance & Control Settings</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Platform configuration, security rules, and database integrity.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                      <Database className="w-4 h-4 text-emerald-600" />
                      <span>Database Storage Status</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      Cloud database connection is active and responding with low latency. Real-time audit logs are continuously recorded.
                    </p>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-bold font-mono">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Status: Operational (Connected)</span>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                      <Sliders className="w-4 h-4 text-emerald-600" />
                      <span>Role-Based Access Control (RBAC)</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      Logged in as <strong className="text-slate-900 font-mono">{adminUserDisplay}</strong>. Full CRUD permissions enabled for harvest inventory and order dispatch management.
                    </p>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-200 text-slate-800 rounded-lg text-xs font-bold uppercase font-mono">
                      <span>Scope: {admin.role === 'admin' ? 'Root Administrator' : 'Staff Member'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

      {/* ==========================================
          SUBTAB 2: INVENTORY CRUD
          ========================================== */}
      {activeSubTab === 'products' && (
        <div className="space-y-6 animate-fade-in" id="admin-subview-products">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-800">Inventory Management</h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Manage store products, stock levels, and pricing</p>
            </div>

            <button
              onClick={openProductCreate}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              id="admin-create-product-trigger"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>

          {/* Form Modal inside CRUD */}
          {showProductForm && (
            <div className="p-6 bg-white rounded-xl border border-slate-200/80 shadow-xs relative" id="crud-product-form-box">
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowProductForm(false)} 
                    className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Back</span>
                  </button>
                  <h4 className="font-display font-bold text-slate-900 text-sm">
                    {editingProduct ? `Edit Product (ID: #${editingProduct.product_id})` : 'Add New Product'}
                  </h4>
                </div>
                <button 
                  type="button"
                  onClick={() => setShowProductForm(false)} 
                  className="px-2.5 py-1 hover:bg-slate-100 rounded-lg text-slate-500 text-xs font-medium transition-colors border border-slate-200"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-500 font-medium block mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Organic Apples"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-all text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-500 font-medium block mb-1">Category *</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-all text-slate-700 font-medium"
                    >
                      <option value="Vegetables">Vegetables</option>
                      <option value="Fruits">Fruits</option>
                      <option value="Tea & Coffee">Tea & Coffee</option>
                      <option value="Dairy & Honey">Dairy & Honey</option>
                      <option value="Spices & Herbs">Spices & Herbs</option>
                      <option value="Grains & Lentils">Grains & Lentils</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 font-medium block mb-1">Price (NPR) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={prodPrice}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '') setProdPrice('');
                        else {
                          const parsed = parseFloat(val);
                          setProdPrice(isNaN(parsed) ? '' : parsed);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-all text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-500 font-medium block mb-1">Stock Quantity *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={prodStock}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '') setProdStock('');
                        else {
                          const parsed = parseInt(val, 10);
                          setProdStock(isNaN(parsed) ? '' : parsed);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-all text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-500 font-medium block mb-1">Product Image</label>
                  
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3" id="admin-product-image-uploader-box">
                    <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-slate-200">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                        <img
                          src={prodImageUrl || "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=400"}
                          alt="Product Preview"
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&q=80&w=400";
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-semibold text-slate-800 block truncate">Image Preview</span>
                        <p className="text-[11px] text-slate-500 font-medium">Upload an image or paste a photo URL below.</p>
                        {prodImageUrl && (
                          <button
                            type="button"
                            onClick={() => setProdImageUrl('')}
                            className="mt-1 text-[10px] text-rose-600 hover:underline font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset Photo</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-slate-200">
                      <div>
                        <label className="text-[11px] font-medium text-slate-600 block mb-1">Upload File</label>
                        <label className="flex items-center justify-center gap-2 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer transition-all">
                          <Upload className="w-3.5 h-3.5 text-slate-600" />
                          <span>Choose File...</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 5 * 1024 * 1024) {
                                alert('Image file size should be less than 5MB.');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setProdImageUrl(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-slate-600 block mb-1">Or Paste Image URL</label>
                        <input
                          type="text"
                          value={prodImageUrl}
                          onChange={(e) => setProdImageUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-all text-slate-800 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-500 font-medium block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                    placeholder="Product details, origins, packaging..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 transition-all text-slate-800"
                  ></textarea>
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-all cursor-pointer"
                  >
                    {editingProduct ? 'Save Changes' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Table Container */}
          <div className="bg-white border-b border-slate-200/80" id="admin-crud-products-list">
            <div className="pb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 focus:outline-none focus:border-emerald-500 rounded-xl text-xs text-slate-800"
                />
              </div>
            </div>

            {loadingProducts ? (
              <div className="text-center py-20 text-xs text-slate-400">Loading inventory...</div>
            ) : (
              <>
                {/* Desktop & Tablet Table View */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-white text-xs text-slate-400 font-semibold uppercase tracking-wider border-b border-[#F0F0F0]">
                        <th className="py-3 px-4">ID</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-right">Stock</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F0F0] text-xs font-medium text-slate-800 bg-white">
                      {products
                        .filter(p => !filterQuery || p.name.toLowerCase().includes(filterQuery.toLowerCase()))
                        .map((p) => (
                          <tr key={p.product_id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3 px-4 font-mono text-slate-400">#{p.product_id}</td>
                            <td className="py-3 px-4 max-w-xs md:max-w-md">
                              <div className="flex items-center gap-3">
                                <LazyImage
                                  src={p.image_url}
                                  alt={p.name}
                                  className="w-10 h-10 rounded-lg object-cover border border-slate-200/80 bg-slate-50"
                                  containerClassName="w-10 h-10 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <span className="block font-semibold text-slate-900 text-xs">{p.name}</span>
                                  <ProductDescriptionSpec text={p.description} />
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-600">{p.category}</td>
                            <td className="py-3 px-4 text-right font-mono text-slate-900 font-semibold">NPR {p.price}</td>
                            <td className="py-3 px-4 text-right font-mono">
                              {p.stock_quantity <= 0 ? (
                                <span className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                                  Out of Stock
                                </span>
                              ) : p.stock_quantity < 15 ? (
                                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                                  Low Stock ({p.stock_quantity})
                                </span>
                              ) : (
                                <span className="text-slate-600">{p.stock_quantity} units</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => openProductUpdate(p)}
                                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                  title="Edit Product"
                                >
                                  <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p)}
                                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                  title="Delete Product"
                                  id={`delete-product-btn-${p.product_id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile View Card List */}
                <div className="block sm:hidden divide-y divide-[#F0F0F0]">
                  {products
                    .filter(p => !filterQuery || p.name.toLowerCase().includes(filterQuery.toLowerCase()))
                    .map((p) => (
                      <div key={p.product_id} className="p-4 space-y-3 bg-white hover:bg-slate-50/40 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="w-11 h-11 rounded-lg object-cover border border-slate-200 bg-slate-50 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-900 text-xs">{p.name}</span>
                                <span className="text-[10px] font-mono text-slate-400">#{p.product_id}</span>
                              </div>
                              <span className="text-[11px] text-slate-500 block">{p.category}</span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono font-semibold text-slate-900 text-xs block">NPR {p.price}</span>
                            {p.stock_quantity <= 0 ? (
                              <span className="text-[9px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                                Out of Stock
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-slate-500">{p.stock_quantity} in stock</span>
                            )}
                          </div>
                        </div>

                        <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                          <ProductDescriptionSpec text={p.description} />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            onClick={() => openProductUpdate(p)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                            id={`mobile-delete-product-btn-${p.product_id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* CONFIRM DELETE PRODUCT MODAL */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 animate-fade-in" id="confirm-delete-product-modal">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 p-6 space-y-5 animate-scale-up">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-rose-100 text-rose-600 rounded-2xl shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-900">Confirm Inventory Deletion</h4>
                <p className="text-xs text-slate-400 font-mono">This action cannot be undone</p>
              </div>
            </div>

            <div className="p-4 bg-rose-50/60 border border-rose-100 rounded-2xl flex items-center gap-3">
              <img
                src={deletingProduct.image_url}
                alt={deletingProduct.name}
                className="w-12 h-12 rounded-xl object-cover border border-rose-200/80 bg-white"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1">
                <span className="font-bold text-slate-900 text-sm block truncate">{deletingProduct.name}</span>
                <span className="text-xs text-slate-500 block truncate">
                  Category: {deletingProduct.category} • NPR {deletingProduct.price}
                </span>
                <span className="text-[10px] font-mono font-bold text-rose-600 block mt-0.5">
                  Item ID: #{deletingProduct.product_id}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Are you sure you want to delete <strong className="text-slate-900">{deletingProduct.name}</strong> from the store inventory? This item will be permanently removed from the live customer catalog.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                disabled={isDeletingProduct}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                id="cancel-delete-product-btn"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                disabled={isDeletingProduct}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                id="confirm-delete-product-btn"
              >
                {isDeletingProduct ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Deleting Product...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Yes, Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          SUBTAB 3: ORDER DISPATCHES
          ========================================== */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6 animate-fade-in" id="admin-subview-orders">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-800">Order Dispatches</h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Manage orders, status updates, and customer validations</p>
            </div>
            <button
              onClick={() => { loadOrders(); loadStats(); }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all cursor-pointer w-fit"
              title="Fetch latest customer orders"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin text-emerald-600' : ''}`} />
              <span>Refresh Orders</span>
            </button>
          </div>

          <div className="bg-white border-b border-slate-200/80" id="admin-orders-dispatches-list">
            {loadingOrders ? (
              <div className="text-center py-20 text-xs text-slate-400">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 text-slate-400 space-y-2">
                <p className="text-sm">No orders recorded yet.</p>
              </div>
            ) : (
              <>
                {/* Desktop & Tablet Table View */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-white text-xs text-slate-400 font-semibold uppercase tracking-wider border-b border-[#F0F0F0]">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Contact Phone</th>
                        <th className="py-3 px-4">Order Date</th>
                        <th className="py-3 px-4 text-right">Total Amount</th>
                        <th className="py-3 px-4">Delivery Status</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F0F0] text-xs font-medium text-slate-800 bg-white">
                      {orders.map((o) => (
                        <tr key={o.order_id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-4 font-mono font-semibold text-slate-900">#{o.order_id}</td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-900 block text-xs">{o.customer_name}</span>
                            {o.product_names && (
                              <span className="text-xs text-slate-600 block mt-0.5">{o.product_names}</span>
                            )}
                            {o.payment_method && (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded font-mono inline-block mt-1">
                                {o.payment_method}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1.5 text-slate-800 font-mono font-semibold text-xs">
                                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>{o.customer_phone || 'N/A'}</span>
                              </div>
                              {o.customer_phone && o.customer_phone !== 'N/A' && (
                                <a
                                  href={`tel:${o.customer_phone}`}
                                  className="px-2 py-1 text-xs font-semibold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors inline-flex items-center gap-1 w-fit cursor-pointer"
                                  title="Call customer to validate order"
                                >
                                  <PhoneCall className="w-3 h-3 text-emerald-600" />
                                  <span>Call to Validate</span>
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-500">
                            {new Date(o.order_date).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: 'numeric'
                            })}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">NPR {o.total_amount.toLocaleString()}</td>
                          <td className="py-3 px-4">
                            {o.status === 'cancelled' ? (
                              <div className="space-y-1">
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-800 text-[11px] font-semibold cursor-not-allowed">
                                  <Lock className="w-3 h-3 text-rose-600 shrink-0" />
                                  <span>{o.cancelled_by === 'customer' ? 'Cancelled by Customer' : 'Cancelled'}</span>
                                </div>
                                {o.cancellation_reason && o.cancelled_by !== 'customer' && o.cancellation_reason !== 'Cancelled by customer' && (
                                  <p className="text-[10px] text-rose-700 font-medium max-w-[170px] truncate" title={o.cancellation_reason}>
                                    Reason: {o.cancellation_reason}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <select
                                value={o.status}
                                onChange={(e) => onStatusSelectChange(o, e.target.value)}
                                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold focus:outline-none transition-colors cursor-pointer ${
                                  o.status === 'completed'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : o.status === 'processing'
                                    ? 'bg-sky-50 border-sky-200 text-sky-800'
                                    : 'bg-amber-50 border-amber-200 text-amber-800'
                                }`}
                              >
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancel Order...</option>
                              </select>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => inspectSpecificOrder(o.order_id)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Inspect Order Details"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-600" />
                              <span>Inspect</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile View Card List for Order Dispatches */}
                <div className="block sm:hidden divide-y divide-slate-100">
                  {orders.map((o) => (
                    <div key={o.order_id} className="p-4 space-y-3 bg-white hover:bg-slate-50/30 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono font-extrabold text-sm text-slate-900 block">Order #{o.order_id}</span>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            {new Date(o.order_date).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: 'numeric'
                            })}
                          </span>
                        </div>

                        <div>
                          {o.status === 'cancelled' ? (
                            <div className="space-y-1 text-right">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-800 text-[11px] font-bold">
                                <Lock className="w-3 h-3 text-rose-600 shrink-0" />
                                <span>{o.cancelled_by === 'customer' ? 'Cancelled by Customer' : 'Cancelled'}</span>
                              </span>
                            </div>
                          ) : (
                            <select
                              value={o.status}
                              onChange={(e) => onStatusSelectChange(o, e.target.value)}
                              className={`px-3 py-2 rounded-xl border text-xs font-bold focus:outline-none cursor-pointer ${
                                o.status === 'completed'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : o.status === 'processing'
                                  ? 'bg-sky-50 border-sky-200 text-sky-850'
                                  : 'bg-amber-50 border-amber-200 text-amber-800'
                              }`}
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancel Order...</option>
                            </select>
                          )}
                        </div>
                      </div>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs">{o.customer_name}</span>
                          {o.payment_method && (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded font-mono">
                              {o.payment_method}
                            </span>
                          )}
                        </div>
                        {o.product_names && (
                          <p className="text-slate-600 font-medium text-[11px] line-clamp-2">{o.product_names}</p>
                        )}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                          <span className="text-slate-400 font-mono text-[10px]">Invoice Total:</span>
                          <span className="font-mono font-bold text-slate-900 text-sm">NPR {o.total_amount.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {o.customer_phone && o.customer_phone !== 'N/A' && (
                          <a
                            href={`tel:${o.customer_phone}`}
                            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl transition-colors cursor-pointer"
                          >
                            <PhoneCall className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>Call {o.customer_phone}</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => inspectSpecificOrder(o.order_id)}
                          className="min-h-[44px] px-4 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4 text-slate-500 shrink-0" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Expanded Order Specification details modal */}
          {viewingOrderDetails && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4" id="admin-view-order-detail-modal">
              <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 p-6 space-y-5">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setViewingOrderDetails(null)}
                      className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                      title="Back to Order Dispatches"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Back</span>
                    </button>
                    <div>
                      <h4 className="font-display font-extrabold text-lg text-slate-900 leading-tight">
                        Receipt Info (#{viewingOrderDetails.order.order_id})
                      </h4>
                      <span className="text-[10px] font-bold uppercase text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded mt-0.5 inline-block">
                        {viewingOrderDetails.order.status}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setViewingOrderDetails(null)}
                    className="p-1.5 border border-slate-100 hover:bg-slate-50 rounded-xl text-slate-400 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Direct Call Validation Banner */}
                <div className="bg-emerald-50/90 border border-emerald-200 p-3.5 rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-600 text-white rounded-xl shrink-0 shadow-xs">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider font-mono block">Customer Contact Number</span>
                      <span className="text-xs font-mono font-extrabold text-slate-900 block">{viewingOrderDetails.order.customer_phone || 'N/A'}</span>
                      <span className="text-[10px] text-emerald-700 block">Call buyer to validate order before dispatch</span>
                    </div>
                  </div>
                  {viewingOrderDetails.order.customer_phone && viewingOrderDetails.order.customer_phone !== 'N/A' && (
                    <a
                      href={`tel:${viewingOrderDetails.order.customer_phone}`}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all shrink-0"
                      title="Click to call customer now"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Now</span>
                    </a>
                  )}
                </div>

                <div className="space-y-2 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100 font-medium">
                  <div className="flex justify-between text-slate-500">
                    <span>Buyer Name:</span>
                    <span className="text-slate-800 font-bold">{viewingOrderDetails.order.customer_name}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Email Account:</span>
                    <span className="text-slate-800">{viewingOrderDetails.order.customer_email}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Phone Number:</span>
                    <span className="text-slate-800 font-mono font-bold flex items-center gap-1">
                      <Phone className="w-3 h-3 text-emerald-600" />
                      {viewingOrderDetails.order.customer_phone}
                    </span>
                  </div>
                  {viewingOrderDetails.order.delivery_address && (
                    <div className="flex justify-between text-slate-500 bg-amber-50/50 p-2 rounded-lg border border-amber-100/60">
                      <span>Delivery Location:</span>
                      <span className="text-amber-900 font-bold text-right">{viewingOrderDetails.order.delivery_address}</span>
                    </div>
                  )}
                  {viewingOrderDetails.order.payment_method && (
                    <div className="flex justify-between text-slate-500">
                      <span>Payment Method:</span>
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded font-mono text-[10px]">
                        {viewingOrderDetails.order.payment_method}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Cargo Cargo Lines:</span>
                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                    {viewingOrderDetails.details.map((l: any) => (
                      <div key={l.detail_id} className="flex justify-between items-center text-xs p-2 bg-slate-50/50 rounded-lg border border-slate-100 font-semibold text-slate-800">
                        <span>{l.product_name} <span className="text-slate-400 text-[10px] font-normal">x{l.quantity}</span></span>
                        <span className="font-mono">NPR {(l.unit_price * l.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-baseline border-t border-slate-100 pt-4">
                  <span className="text-xs font-bold text-slate-650">Direct Total Cargo:</span>
                  <span className="text-lg font-display font-extrabold text-slate-900 font-mono">
                    NPR {viewingOrderDetails.order.total_amount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          SUBTAB 4: SYSTEM AUDITS LOG
          ========================================== */}
      {activeSubTab === 'logs' && (
        <div className="space-y-6 animate-fade-in" id="admin-subview-logs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-slate-800">Permanent Operations Audit Logs</h3>
              <p className="text-xs text-slate-400 font-mono uppercase mt-0.5">Chronologically recording regulatory access and administrative triggers</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter logs..."
                  value={auditSearchQuery}
                  onChange={(e) => setAuditSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-emerald-500 w-36 sm:w-48"
                  id="admin-audit-logs-search-input"
                />
              </div>

              {/* Clear button visible ONLY for admin role (RBAC strict checking) */}
              {admin.role === 'admin' ? (
                <button
                  onClick={handleClearAuditLogs}
                  className="px-3.5 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 hover:border-rose-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
                  id="admin-clear-audit-logs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Archive</span>
                </button>
              ) : (
                <div className="text-[10px] font-mono text-slate-400 border border-slate-200 p-2 rounded-lg bg-slate-50 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>ADMIN ONLY</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs" id="admin-logs-table-view">
            <div className="max-h-125 overflow-y-auto">
              {!stats || !stats.auditLogs ? (
                <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>Waiting for events loading...</span>
                </div>
              ) : stats.auditLogs.length === 0 ? (
                <p className="p-8 text-center text-slate-400 text-xs">Logs cleared dynamically.</p>
              ) : (
                <>
                  {/* Desktop & Tablet Table View */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-mono tracking-wider uppercase text-slate-500 border-b border-slate-200/80 sticky top-0 bg-white z-10 shadow-2xs">
                          <th className="p-4 font-semibold">Epoch ID</th>
                          <th className="p-4 font-semibold">User Role</th>
                          <th className="p-4 font-semibold">Identity</th>
                          <th className="p-4 font-semibold">Trigger Action</th>
                          <th className="p-4 font-semibold">Details / Payload Information</th>
                          <th className="p-4 font-semibold">Timestamp</th>
                          <th className="p-4 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        <AnimatePresence mode="popLayout" initial={false}>
                          {stats.auditLogs
                            .filter((log: AuditLog) => {
                              if (!auditSearchQuery.trim()) return true;
                              const q = auditSearchQuery.toLowerCase();
                              return (
                                log.log_id.toString().includes(q) ||
                                (log.username && log.username.toLowerCase().includes(q)) ||
                                (log.action && log.action.toLowerCase().includes(q)) ||
                                (log.details && log.details.toLowerCase().includes(q)) ||
                                (log.user_type && log.user_type.toLowerCase().includes(q))
                              );
                            })
                            .map((log: AuditLog) => (
                              <motion.tr
                                key={log.log_id}
                                initial={{ opacity: 0, y: -8, scale: 0.99 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 25, scale: 0.96, transition: { duration: 0.22 } }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                                layout
                                className="hover:bg-slate-50/80 transition-colors font-mono"
                              >
                                <td className="p-4 text-slate-400 font-normal">#{log.log_id}</td>
                                <td className="p-4">
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                                    log.user_type === 'admin' 
                                      ? 'bg-amber-50 text-amber-900 border-amber-200/80'
                                      : log.user_type === 'staff'
                                      ? 'bg-blue-50 text-blue-800 border border-blue-200/80'
                                      : log.user_type === 'customer'
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
                                      : 'bg-slate-100 text-slate-600 border-slate-200'
                                  }`}>
                                    {log.user_type}
                                  </span>
                                </td>
                                <td className="p-4 text-slate-900 font-bold font-sans">@{log.username}</td>
                                <td className="p-4 text-emerald-950 font-bold">{log.action}</td>
                                <td className="p-4 text-slate-600 font-sans font-normal text-[11px] leading-relaxed max-w-[320px]">
                                  {log.details}
                                </td>
                                <td className="p-4 text-slate-400 font-normal whitespace-nowrap">
                                  {new Date(log.timestamp).toLocaleTimeString(undefined, {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit'
                                  })}
                                </td>
                                <td className="p-4 text-right whitespace-nowrap">
                                  <button
                                    onClick={() => handleDeleteAuditLog(log.log_id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition cursor-pointer"
                                    title="Delete log row"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </motion.tr>
                            ))}
                        </AnimatePresence>
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile View Audit Log Cards */}
                  <div className="block sm:hidden divide-y divide-slate-100">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {stats.auditLogs
                        .filter((log: AuditLog) => {
                          if (!auditSearchQuery.trim()) return true;
                          const q = auditSearchQuery.toLowerCase();
                          return (
                            log.log_id.toString().includes(q) ||
                            (log.username && log.username.toLowerCase().includes(q)) ||
                            (log.action && log.action.toLowerCase().includes(q)) ||
                            (log.details && log.details.toLowerCase().includes(q))
                          );
                        })
                        .map((log: AuditLog) => (
                          <motion.div
                            key={log.log_id}
                            initial={{ opacity: 0, y: -8, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 25, scale: 0.96, transition: { duration: 0.22 } }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            layout
                            className="p-3.5 space-y-2 bg-white text-xs font-mono"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400 font-normal text-[11px]">#{log.log_id} • @{log.username}</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                  log.user_type === 'admin' 
                                    ? 'bg-amber-100/60 text-amber-800'
                                    : log.user_type === 'staff'
                                    ? 'bg-blue-50 text-blue-700'
                                    : log.user_type === 'customer'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}>
                                  {log.user_type}
                                </span>
                                <button
                                  onClick={() => handleDeleteAuditLog(log.log_id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                                  title="Delete log"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-bold text-slate-900 font-sans text-xs">{log.action}</span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            {log.details && (
                              <p className="text-[11px] text-slate-600 font-sans leading-snug bg-slate-50 p-2 rounded-lg border border-slate-100">
                                {log.details}
                              </p>
                            )}
                          </motion.div>
                        ))}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          SUBTAB 4: CUSTOMER INQUIRIES
          ========================================== */}
      {activeSubTab === 'inquiries' && (
        <div className="space-y-6 animate-fade-in" id="admin-subview-inquiries">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                  ✉️ Customer Direct Inquiries
                </h3>
                {inquiries.filter(i => i.status === 'unread').length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300 font-mono animate-pulse">
                    {inquiries.filter(i => i.status === 'unread').length} Unread
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Incoming messages and produce order inquiries sent via store contact form
              </p>
            </div>

            <button
              onClick={loadInquiries}
              disabled={loadingInquiries}
              className="px-3.5 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
              id="admin-refresh-inquiries-btn"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${loadingInquiries ? 'animate-spin' : ''}`} />
              <span>Refresh Inquiries</span>
            </button>
          </div>

          {loadingInquiries ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
              <p className="text-xs text-slate-400 font-semibold">Loading customer inquiries...</p>
            </div>
          ) : inquiries.length === 0 ? (
            <div className="p-12 bg-slate-50 border border-dashed border-slate-200 rounded-3xl text-center space-y-3">
              <Mail className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-700 text-sm">No Customer Inquiries Yet</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Direct messages submitted via the "Send Us a Direct Message" form in the store Contact Us modal will appear here.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs" id="admin-inquiries-table-view">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-mono tracking-wider uppercase text-slate-500 border-b border-slate-200/80">
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold">Customer Name</th>
                      <th className="p-4 font-bold">Contact Info</th>
                      <th className="p-4 font-bold">Message Content</th>
                      <th className="p-4 font-bold">Received At</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {inquiries.map((inq: CustomerInquiry) => (
                      <tr key={inq.inquiry_id} className={`hover:bg-slate-50/60 transition-colors ${inq.status === 'unread' ? 'bg-amber-50/30' : ''}`}>
                        <td className="p-4">
                          {inq.status === 'unread' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-mono">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping" />
                              Unread
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-mono">
                              <CheckCircle2 className="w-3 h-3 text-slate-400" />
                              Read
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-bold text-slate-900 font-sans">{inq.name}</td>
                        <td className="p-4 font-mono text-emerald-800 text-[11px] font-semibold">{inq.email_or_phone}</td>
                        <td className="p-4 font-sans text-slate-600 leading-relaxed max-w-xs sm:max-w-md break-words">
                          {inq.message}
                        </td>
                        <td className="p-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                          {new Date(inq.created_at).toLocaleDateString()} {new Date(inq.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="p-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleInquiryStatus(inq.inquiry_id, inq.status)}
                              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition cursor-pointer border ${
                                inq.status === 'unread'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                              }`}
                              title={inq.status === 'unread' ? 'Mark as Read' : 'Mark as Unread'}
                            >
                              {inq.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                            </button>
                            <button
                              onClick={() => handleDeleteInquiry(inq.inquiry_id)}
                              className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition cursor-pointer"
                              title="Delete inquiry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          SUBTAB 5: SYSTEM GOVERNANCE & SETTINGS
          ========================================== */}
      {activeSubTab === 'settings' && (
        <div className="space-y-6 animate-fade-in" id="admin-settings">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900">System Governance & Settings</h3>
            <p className="text-xs text-slate-500 font-sans mt-0.5">Database storage health, latency monitoring, and global store contact settings management</p>
          </div>

          {/* CARD 1: STORE & CONTACT INFORMATION MANAGEMENT */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5" id="admin-contact-settings-card">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 bg-emerald-50 text-[#1E5631] border border-emerald-200/60 rounded-2xl">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-900">
                  🏪 Store & Contact Information Management
                </h4>
                <p className="text-xs text-slate-500 font-sans">
                  Manage official store contacts. All values are dynamically bound and updated in real-time across customer views.
                </p>
              </div>
            </div>

            {contactMsg && (
              <div className={`p-4 rounded-2xl text-xs font-bold leading-relaxed flex items-center justify-between gap-2 animate-fade-in ${
                contactMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`} id="contact-settings-msg-banner">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{contactMsg.text}</span>
                </div>
                <button 
                  onClick={() => setContactMsg(null)}
                  className="p-1 hover:opacity-75 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <form onSubmit={handleSaveContactSettings} className="space-y-4" id="contact-settings-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Primary Phone */}
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Primary Phone Number *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="e.g. +977 9841234567"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white text-slate-800 font-semibold transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">Main customer hotline & support contact</p>
                </div>

                {/* Support Email */}
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Support Email Address *</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g. support@hamrobari.com"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white text-slate-800 font-semibold transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">Official email for customer inquiries & order dispatches</p>
                </div>

                {/* Physical Store Address */}
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Physical Store / Warehouse Address *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactAddress}
                    onChange={(e) => setContactAddress(e.target.value)}
                    placeholder="e.g. Kalimati Fruit & Vegetable Market, Kathmandu, Nepal"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white text-slate-800 font-semibold transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">Main distribution hub & pickup warehouse</p>
                </div>

                {/* Business Working Hours */}
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Business Working Hours *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactHours}
                    onChange={(e) => setContactHours(e.target.value)}
                    placeholder="e.g. Sun - Fri: 6:00 AM - 8:00 PM (NPT)"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white text-slate-800 font-semibold transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">Customer service operating schedule</p>
                </div>

                {/* WhatsApp Number / Direct Link */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                    <span>WhatsApp Number / Direct Link *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactWhatsapp}
                    onChange={(e) => setContactWhatsapp(e.target.value)}
                    placeholder="e.g. +977 9841234567"
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-600 focus:bg-white text-slate-800 font-semibold transition-all"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">Used to generate instant WhatsApp click-to-chat links for customers</p>
                </div>
              </div>

              {/* Submit CTA Button */}
              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={savingContact}
                  className="px-6 py-3 bg-[#1E5631] hover:bg-[#164323] text-white text-xs font-bold rounded-2xl shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  id="btn-save-contact-settings"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingContact ? 'Saving Changes...' : 'Save Contact Changes'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* CARD 2: DATABASE STORAGE STATUS & SYSTEM GOVERNANCE */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5" id="admin-db-storage-status-card">
            <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-[#1E5631] border border-emerald-200/60 rounded-2xl">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-base text-slate-900">Database Storage Status & Connection Health</h4>
                  <p className="text-xs text-slate-500">Monitored ping latency & collection capacity status</p>
                </div>
              </div>

              {/* Status Badge Indicator */}
              <div id="admin-db-status-badge">
                {healthChecking ? (
                  <span className="px-3 py-1.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-full text-xs font-bold font-mono flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" />
                    <span>Pinging database...</span>
                  </span>
                ) : dbHealth?.status === 'Operational' ? (
                  <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-extrabold font-mono flex items-center gap-1.5 shadow-2xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
                    <span>🟢 Status: Operational (Connected)</span>
                  </span>
                ) : dbHealth?.status === 'Degraded Performance' ? (
                  <span className="px-3.5 py-1.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-extrabold font-mono flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                    <span>🟡 Status: Degraded Performance</span>
                  </span>
                ) : (
                  <span className="px-3.5 py-1.5 bg-rose-100 text-rose-800 border border-rose-300 rounded-full text-xs font-extrabold font-mono flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
                    <span>🔴 Status: Connection Failed</span>
                  </span>
                )}
              </div>
            </div>

            {/* Metrics Bento Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-slate-500">
                  <HardDrive className="w-4 h-4 text-emerald-700" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Active Provider</span>
                </div>
                <p className="font-bold text-sm text-slate-900 font-mono pt-1">
                  {dbHealth?.provider || 'JSON Database Storage (db.json)'}
                </p>
                <span className="text-[10px] text-slate-400 block font-sans font-normal">Persistent JSON file storage engine</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-slate-500">
                  <Activity className="w-4 h-4 text-sky-600" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Response Latency</span>
                </div>
                <p className="font-bold text-sm text-slate-900 font-mono pt-1">
                  {dbHealth ? `${dbHealth.latencyMs} ms` : '24 ms'}
                </p>
                <span className="text-[10px] text-slate-400 block font-sans font-normal">Automated ping query check (30s)</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-slate-500">
                  <Database className="w-4 h-4 text-amber-600" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Storage Usage</span>
                </div>
                <p className="font-bold text-sm text-slate-900 font-mono pt-1">
                  {dbHealth?.storageUsedMb || '0.28 MB / 500 MB'}
                </p>
                <span className="text-[10px] text-slate-400 block font-sans font-normal">Capacity utilization quota</span>
              </div>
            </div>

            {/* Notification message banner */}
            {dbControlMsg && (
              <div className={`p-3.5 rounded-2xl text-xs font-medium flex items-center justify-between gap-2 animate-fade-in ${
                dbControlMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}>
                <span>{dbControlMsg.text}</span>
                <button 
                  onClick={() => setDbControlMsg(null)}
                  className="p-1 hover:opacity-75 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Interactive Control Buttons Bar */}
            <div className="pt-2 flex items-center gap-2.5 flex-wrap" id="admin-db-control-buttons">
              <button
                type="button"
                onClick={() => checkDbHealth(true)}
                disabled={healthChecking}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                id="btn-test-db-connection"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${healthChecking ? 'animate-spin' : ''}`} />
                <span>Test Connection</span>
              </button>

              <button
                type="button"
                onClick={handleFlushCache}
                className="px-4 py-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-300/80 text-amber-900 font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-2"
                id="btn-flush-db-cache"
              >
                <Activity className="w-3.5 h-3.5 text-amber-700" />
                <span>Flush Cache</span>
              </button>

              <button
                type="button"
                onClick={handleSeedSampleData}
                className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300/80 text-emerald-900 font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-2"
                id="btn-seed-sample-data"
              >
                <Database className="w-3.5 h-3.5 text-emerald-700" />
                <span>Seed Sample Data</span>
              </button>

              <button
                type="button"
                onClick={handleResetAppState}
                className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-2"
                id="btn-reset-app-data"
              >
                <RotateCcw className="w-3.5 h-3.5 text-rose-700" />
                <span>Reset Local Storage & App Data</span>
              </button>

              <button
                type="button"
                onClick={handleExportBackup}
                className="px-4.5 py-2.5 bg-[#1E5631] hover:bg-[#164323] text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-2 ml-auto"
                id="btn-export-backup-json"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Backup (JSON)</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </main>

      {/* Admin Order Cancellation Reason Prompt Modal */}
      {adminCancelModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 animate-fade-in" id="admin-cancel-reason-modal">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display font-extrabold text-base text-slate-900">Cancel Order #{adminCancelModalOrder.order_id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminCancelModalOrder(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1 font-medium">
              <p>Customer: <strong className="text-slate-800">{adminCancelModalOrder.customer_name || 'Buyer'}</strong></p>
              <p>Order Total: <strong className="text-slate-800 font-mono">NPR {adminCancelModalOrder.total_amount.toLocaleString()}</strong></p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Reason for Order Cancellation <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={adminCancellationReason}
                onChange={(e) => setAdminCancellationReason(e.target.value)}
                placeholder="Write reason for cancellation (e.g., Out of stock, Customer phone unreachable, Invalid delivery address, etc.)"
                className="w-full p-3 text-xs bg-white border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 rounded-xl focus:outline-none transition-all text-slate-800 font-medium placeholder:text-slate-400"
              />

              {/* Quick reason tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  'Out of stock',
                  'Address unreachable',
                  'Customer requested via phone',
                  'Payment verification failed'
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setAdminCancellationReason(chip)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 text-[10px] font-bold text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAdminCancelModalOrder(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Keep Order Active
              </button>
              <button
                type="button"
                onClick={confirmAdminCancellation}
                disabled={isSubmittingAdminCancel || !adminCancellationReason.trim()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                {isSubmittingAdminCancel ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirm Cancellation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Admin Floating Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-700/80 flex items-center gap-3 text-xs font-bold animate-slide-up" id="admin-toast-banner">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="p-1 hover:opacity-75 transition cursor-pointer ml-2">
            <X className="w-4 h-4 text-emerald-300" />
          </button>
        </div>
      )}
    </div>
  );
}
