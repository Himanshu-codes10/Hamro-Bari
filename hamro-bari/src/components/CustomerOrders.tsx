import React, { useState, useEffect } from 'react';
import { Calendar, Package, ChevronDown, ChevronUp, ShoppingBag, DollarSign, FileText, Printer, Download, Eye, X, ArrowLeft, Clock, XCircle, AlertCircle, Lock, ShieldCheck, CheckCircle2, User, Mail, LogOut } from 'lucide-react';
import { Order, OrderDetail, AuthUser } from '../types.js';
import { jsPDF } from 'jspdf';
import { LazyImage } from './LazyImage';

interface CustomerOrdersProps {
  customerToken: string | null;
  customer?: AuthUser | null;
  onUpdateCustomer?: (updatedUser: AuthUser) => void;
  onLogoutCustomer?: () => void;
  onGoToProfile?: () => void;
  onCancelOrder?: (orderId: number) => Promise<{ success: boolean; message?: string }>;
  onBackToShop?: () => void;
}

export default function CustomerOrders({ customerToken, customer, onUpdateCustomer, onLogoutCustomer, onGoToProfile, onCancelOrder, onBackToShop }: CustomerOrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null);
  
  // Track which order is currently expanded to view its child details
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [expandedDetails, setExpandedDetails] = useState<OrderDetail[]>([]);
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);

  // Receipt Modal State
  const [receiptModalOrder, setReceiptModalOrder] = useState<Order | null>(null);
  const [receiptModalDetails, setReceiptModalDetails] = useState<OrderDetail[]>([]);
  const [fetchingReceipt, setFetchingReceipt] = useState<boolean>(false);

  // Cancel Confirmation Modal State
  const [cancelConfirmOrder, setCancelConfirmOrder] = useState<Order | null>(null);

  const printReceipt = (order: Order, details: OrderDetail[]) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to print the receipt.");
      return;
    }

    const itemsHtml = details.map(det => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #f1f5f9;">
          <div style="font-weight: 600; color: #0f172a;">${det.product_name || 'Item'}</div>
          <div style="font-size: 11px; color: #64748b;">${det.unit_price} each</div>
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; text-align: center; color: #475569;">${det.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; text-align: right; font-weight: 600; color: #0f172a;">NPR ${(det.unit_price * det.quantity).toLocaleString()}</td>
      </tr>
    `).join('');

    const dateStr = new Date(order.order_date).toLocaleString();

    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - Order #${order.order_id}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #334155; margin: 0; padding: 40px; background-color: #ffffff; }
            .receipt-box { max-width: 600px; margin: auto; border: 1px solid #e2e8f0; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); }
            .header { text-align: center; border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 25px; }
            .brand { font-size: 24px; font-weight: 800; color: #065f46; letter-spacing: 1px; margin: 0; }
            .tagline { font-size: 11px; color: #64748b; margin-top: 5px; }
            .title { font-size: 16px; font-weight: 700; color: #0f172a; text-transform: uppercase; margin-top: 15px; margin-bottom: 0; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px; font-size: 13px; }
            .info-section { background: #f8fafc; padding: 12px 16px; border-radius: 8px; border: 1px solid #f1f5f9; }
            .info-label { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin-bottom: 4px; }
            .info-value { font-weight: 600; color: #1e293b; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 13px; }
            th { background: #f8fafc; padding: 10px; text-align: left; font-weight: 700; color: #475569; border-bottom: 2px solid #e2e8f0; }
            .total-box { display: flex; justify-content: space-between; align-items: baseline; border-top: 2px solid #e2e8f0; pt-15px; font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 20px; padding-top: 15px; }
            .grand-total { font-size: 20px; color: #065f46; }
            .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 40px; font-style: italic; }
            @media print {
              body { padding: 0; }
              .receipt-box { border: none; box-shadow: none; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="receipt-box">
            <div class="header">
              <h1 class="brand">HAMRO BARI</h1>
              <div class="tagline">Empowering Nepal's Independent Growers & family estates</div>
              <h2 class="title">Official Invoice Receipt</h2>
            </div>
            
            <div class="info-grid">
              <div class="info-section">
                <div class="info-label">Order Details</div>
                <div style="margin-bottom: 3px;">Order ID: <b>#${order.order_id}</b></div>
                <div style="margin-bottom: 3px;">Date: <b>${dateStr}</b></div>
                <div>Status: <span style="color: #10b981; font-weight: 700;">Completed (Success)</span></div>
              </div>
              <div class="info-section">
                <div class="info-label">Customer Profile</div>
                <div style="margin-bottom: 3px;">Name: <b>${order.customer_name || 'Valued Customer'}</b></div>
                <div style="margin-bottom: 3px;">Email: <b>${order.customer_email || 'N/A'}</b></div>
                <div>Phone: <b>${order.customer_phone || 'N/A'}</b></div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Purchased Harvests / Category</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div class="total-box">
              <span>Payment Method: <span style="font-weight: normal; color: #475569;">${order.payment_method || 'Cash on Delivery'}</span></span>
              <span>Grand Total: <span class="grand-total">NPR ${order.total_amount.toLocaleString()}</span></span>
            </div>

            <div class="footer">
              Thank you for supporting Nepal's agricultural direct trade!
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const downloadReceiptPDF = (order: Order, details: OrderDetail[]) => {
    try {
      const doc = new jsPDF();
      const dateStr = new Date(order.order_date).toLocaleString();
      const customerName = order.customer_name || 'Valued Customer';
      const customerEmail = order.customer_email || 'N/A';
      const customerPhone = order.customer_phone || 'N/A';
      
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
      doc.text(`#${order.order_id}`, 45, 62);

      doc.setFont("helvetica", "bold");
      doc.text("Date & Time:", 15, 68);
      doc.setFont("helvetica", "normal");
      doc.text(dateStr, 45, 68);

      doc.setFont("helvetica", "bold");
      doc.text("Order Status:", 15, 74);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(16, 185, 129); // emerald-500
      doc.text("Completed (Success)", 45, 74);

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

      details.forEach((item) => {
        if (y > 240) {
          doc.addPage();
          // Draw frame border on new page
          doc.setDrawColor(16, 185, 129);
          doc.setLineWidth(1);
          doc.rect(10, 10, 190, 277);
          y = 25;
        }

        // Draw product name
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 23, 42);
        doc.text(item.product_name || 'Item', 15, y);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(148, 163, 184); // slate-400
        doc.setFontSize(8);
        doc.text("Produce Harvest", 15, y + 4.5);

        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        doc.text(item.quantity.toString(), 120, y, { align: "right" });
        doc.text(`NPR ${item.unit_price.toLocaleString()}`, 155, y, { align: "right" });
        
        const lineTotal = item.unit_price * item.quantity;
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
      doc.text("Payment Method:", 15, y);
      doc.setFont("helvetica", "normal");
      doc.text(order.payment_method || 'Cash on Delivery', 52, y);

      // Calculations right side
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Subtotal:", 135, y);
      doc.text(`NPR ${order.total_amount.toLocaleString()}`, 190, y, { align: "right" });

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
      doc.text(`NPR ${order.total_amount.toLocaleString()}`, 190, y, { align: "right" });

      // Footer brand promise
      y = 265;
      doc.setDrawColor(226, 232, 240);
      doc.line(15, y - 5, 195, y - 5);

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("Thank you for supporting Nepal's independent growers and family estates.", 105, y, { align: "center" });

      doc.save(`receipt_order_${order.order_id}.pdf`);
    } catch (err) {
      console.error(err);
      alert("Failed to download PDF. Please check console logs.");
    }
  };

  const handleOpenReceipt = async (order: Order) => {
    try {
      setFetchingReceipt(true);
      setReceiptModalOrder(order);
      setReceiptModalDetails([]);

      const token = customerToken || localStorage.getItem('hb_customer_token');
      const res = await fetch(`/api/orders/my/${order.order_id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Could not fetch receipt details.');
      const data = await res.json();
      setReceiptModalOrder(data.order || order);
      setReceiptModalDetails(data.details || []);
    } catch (err: any) {
      console.error(err);
      alert("Failed to load receipt information.");
    } finally {
      setFetchingReceipt(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, [customerToken]);

  const openCancelModal = (order: Order, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setCancelConfirmOrder(order);
  };

  const executeOrderCancellation = async () => {
    if (!cancelConfirmOrder) return;
    const orderId = cancelConfirmOrder.order_id;

    const token = customerToken || localStorage.getItem('hb_customer_token');
    if (!token) {
      alert("Authentication required. Please log in as a customer.");
      setCancelConfirmOrder(null);
      return;
    }

    try {
      setCancellingOrderId(orderId);

      if (onCancelOrder) {
        const result = await onCancelOrder(orderId);
        if (result.success) {
          setOrders(prev => prev.map(o => o.order_id === orderId ? { ...o, status: 'cancelled' } : o));
          alert(result.message || `Order #${orderId} has been cancelled successfully.`);
        }
      } else {
        const res = await fetch(`/api/orders/${orderId}/cancel`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to cancel order.');

        setOrders(prev => prev.map(o => o.order_id === orderId ? { ...o, status: 'cancelled' } : o));
        alert(data.message || `Order #${orderId} has been cancelled successfully.`);
      }

      fetchMyOrders();
    } catch (err: any) {
      alert(err.message || 'Error cancelling order.');
    } finally {
      setCancellingOrderId(null);
      setCancelConfirmOrder(null);
    }
  };

  const fetchMyOrders = async () => {
    const token = customerToken || localStorage.getItem('hb_customer_token');
    if (!token) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorHeader(null);
      const res = await fetch('/api/orders/my', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) {
        const contentType = res.headers.get('content-type');
        let errText = 'Failed to retrieve order history.';
        if (contentType && contentType.includes('application/json')) {
          const errData = await res.json().catch(() => ({}));
          errText = errData.error || errText;
        }
        throw new Error(errText);
      }
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } else {
        setOrders([]);
      }
    } catch (err: any) {
      console.error(err);
      setErrorHeader(err.message || 'Error occurred during history loading.');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpandOrder = async (orderId: number) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      setExpandedDetails([]);
      return;
    }

    const token = customerToken || localStorage.getItem('hb_customer_token');

    try {
      setExpandedOrderId(orderId);
      setExpandedDetails([]);
      setLoadingDetails(true);

      const res = await fetch(`/api/orders/my/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Could not fetch nested detail joins.');
      const data = await res.json();
      setExpandedDetails(data.details || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const getStatusStyle = (status: Order['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-55 bg-emerald-50 text-emerald-700 border border-emerald-200/50';
      case 'processing':
        return 'bg-sky-50 text-sky-700 border border-sky-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border border-rose-200/50';
      default:
        return 'bg-amber-50 text-amber-700 border border-amber-200/50';
    }
  };

  if (!customerToken) {
    return (
      <div className="py-20 text-center space-y-4" id="unauthenticated-history-block">
        <Package className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="font-display font-semibold text-slate-800 text-base">Trace your culinary journeys</h3>
        <p className="text-xs text-slate-400 max-w-[280px] mx-auto leading-relaxed font-sans">
          Log in with your client keys to follow your culinary history and trace every single high-altitude selection back to its original grove.
        </p>
      </div>
    );
  }

  // Orders list sorted newest first
  const sortedOrders = [...orders].sort((a, b) => {
    return new Date(b.order_date).getTime() - new Date(a.order_date).getTime() || b.order_id - a.order_id;
  });

  return (
    <div id="customer-orders-root" className="py-6 space-y-6">
      {/* 1. Clean Page Header - Sitting directly on main page background */}
      <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="customer-orders-header">
        <div className="flex items-center gap-3">
          <Package className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900 tracking-tight">Your Order History</h2>
            <p className="text-xs text-slate-500 font-medium">
              {orders.length > 0 ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} placed` : 'Manage your recent orders'}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-slate-200 animate-pulse" id="orders-skeleton-loader">
          {[1, 2, 3].map((i) => (
            <div key={i} className="py-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-200/80 shrink-0" />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-4 bg-slate-200 rounded-md w-28" />
                      <div className="h-4 bg-slate-200/80 rounded-full w-16" />
                    </div>
                    <div className="h-3 bg-slate-200/60 rounded-md w-36" />
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="h-7 bg-slate-200/80 rounded-xl w-24 shrink-0" />
                  <div className="space-y-1 text-right">
                    <div className="h-3 bg-slate-200/60 rounded-md w-16 ml-auto" />
                    <div className="h-5 bg-slate-200 rounded-md w-24" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : errorHeader ? (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium" id="orders-error-block">
          {errorHeader}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-12 text-center space-y-3" id="orders-empty-block">
          <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-500 text-xs font-medium">You have not placed any orders yet.</p>
        </div>
      ) : (
        /* Minimalist Order History List - Borderless full-width items separated by light horizontal divider lines */
        <div className="divide-y divide-slate-200 w-full" id="my-orders-accordion-list">
          {sortedOrders.map((o) => {
            const isExpanded = expandedOrderId === o.order_id;
            const dateObj = new Date(o.order_date);
            const dateStr = dateObj.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
            const dateShortStr = dateObj.toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric'
            });

            return (
              <div
                key={o.order_id}
                className="py-4 sm:py-5 transition-all duration-200 w-full"
                id={`customer-order-row-${o.order_id}`}
              >
                {/* Header Row */}
                <div 
                  onClick={() => toggleExpandOrder(o.order_id)}
                  className="py-1 cursor-pointer hover:bg-slate-50/70 rounded-lg transition-all select-none px-1.5 sm:px-2 -mx-1.5 sm:-mx-2"
                >
                  {/* MOBILE STACKED LAYOUT (< 640px) */}
                  <div className="sm:hidden space-y-2.5">
                    {/* Row 1: Order ID badge, Date, and Status badge (#3 | July 29 | PENDING) */}
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <span className="bg-slate-100 text-slate-900 px-2 py-0.5 rounded-md border border-slate-200/80">#{o.order_id}</span>
                        <span className="text-slate-300">|</span>
                        <span className="text-slate-600 font-sans text-xs">{dateShortStr}</span>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${getStatusStyle(o.status)}`}>
                        {o.status}
                      </span>
                    </div>

                    {/* Row 2: Product names and payment method */}
                    <div className="space-y-1">
                      <h3 className="font-display font-bold text-slate-900 text-sm leading-snug">
                        {o.product_names || `Order #${o.order_id}`}
                      </h3>
                      {o.payment_method && (
                        <span className="inline-block text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full font-mono font-semibold">
                          {o.payment_method}
                        </span>
                      )}
                      {o.status === 'cancelled' && (o.cancelled_by === 'admin' || (o.cancelled_by !== 'customer' && o.cancellation_reason !== 'Cancelled by customer')) && o.cancellation_reason && (
                        <p className="text-[11px] text-rose-700 font-semibold mt-1 bg-rose-50 border border-rose-200/60 px-2.5 py-1 rounded-lg">
                          <strong>Admin Reason:</strong> {o.cancellation_reason}
                        </p>
                      )}
                    </div>

                    {/* Row 3: Price (NPR 200) aligned left, Action Button ('Cancel Order' / 'Invoice') aligned right + Expand Chevron */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="text-left">
                        <span className="text-slate-400 text-[10px] block font-mono">Amount Paid</span>
                        <span className="text-sm font-display font-extrabold text-slate-950 font-mono">
                          NPR {o.total_amount.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Cancellation Quick Action for Pending/Processing */}
                        {o.status !== 'cancelled' && o.status !== 'completed' && (
                          <div onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={(e) => openCancelModal(o, e)}
                              disabled={cancellingOrderId === o.order_id}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-1 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span>{cancellingOrderId === o.order_id ? 'Cancelling...' : 'Cancel Order'}</span>
                            </button>
                          </div>
                        )}

                        {/* Download Invoice Option ONLY for Completed Orders */}
                        {o.status === 'completed' && (
                          <div onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                try {
                                  const res = await fetch(`/api/orders/my/${o.order_id}`, {
                                    headers: { 'Authorization': `Bearer ${customerToken}` }
                                  });
                                  if (!res.ok) throw new Error();
                                  const data = await res.json();
                                  downloadReceiptPDF(data.order || o, data.details || []);
                                } catch {
                                  alert("Failed to fetch invoice details.");
                                }
                              }}
                              className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                            >
                              <Download className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>Invoice</span>
                            </button>
                          </div>
                        )}

                        <div className="p-1.5 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors">
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-emerald-700" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DESKTOP LAYOUT (>= 640px) */}
                  <div className="hidden sm:flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-700 font-mono text-sm font-semibold">
                        #{o.order_id}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-bold text-slate-900 text-sm">{o.product_names || `Order #${o.order_id}`}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${getStatusStyle(o.status)}`}>
                            {o.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{dateStr}</span>
                          </span>
                          {o.payment_method && (
                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-mono font-bold">
                              {o.payment_method}
                            </span>
                          )}
                        </p>

                        {/* Admin cancellation reason if applicable */}
                        {o.status === 'cancelled' && (o.cancelled_by === 'admin' || (o.cancelled_by !== 'customer' && o.cancellation_reason !== 'Cancelled by customer')) && o.cancellation_reason && (
                          <p className="text-[11px] text-rose-700 font-semibold mt-1 bg-rose-50 border border-rose-200/60 px-2.5 py-1 rounded-lg inline-block">
                            <strong>Admin Reason:</strong> {o.cancellation_reason}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Cancellation Quick Action for Pending/Processing */}
                      {o.status !== 'cancelled' && o.status !== 'completed' && (
                        <div onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={(e) => openCancelModal(o, e)}
                            disabled={cancellingOrderId === o.order_id}
                            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-rose-800 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs hover:shadow-xs disabled:opacity-50 shrink-0"
                            title="Cancel this order and return items to store inventory"
                          >
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>{cancellingOrderId === o.order_id ? 'Cancelling...' : 'Cancel Order'}</span>
                          </button>
                        </div>
                      )}

                      {/* Download Invoice Option ONLY for Completed Orders */}
                      {o.status === 'completed' && (
                        <div onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              try {
                                const res = await fetch(`/api/orders/my/${o.order_id}`, {
                                  headers: { 'Authorization': `Bearer ${customerToken}` }
                                });
                                if (!res.ok) throw new Error();
                                const data = await res.json();
                                downloadReceiptPDF(data.order || o, data.details || []);
                              } catch {
                                alert("Failed to fetch invoice details.");
                              }
                            }}
                            className="px-2.5 py-1 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 hover:border-emerald-300 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs shrink-0"
                            title="Download Official Completed Tax Invoice PDF"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Invoice (PDF)</span>
                          </button>
                        </div>
                      )}

                      <div className="text-right">
                        <span className="text-slate-400 text-[10px] block font-mono">Amount Paid</span>
                        <span className="text-base font-display font-bold text-slate-950 font-mono block">
                          NPR {o.total_amount.toLocaleString()}
                        </span>
                      </div>

                      <div className="p-1 px-2 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors">
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-emerald-700" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>
                </div>

                {/* SMOOTH ACCORDION EXPANDABLE DETAILS CONTAINER */}
                <div 
                  className={`grid transition-all duration-300 ease-in-out ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                  }`}
                  id={`nested-details-row-${o.order_id}`}
                >
                  <div className="overflow-hidden">
                    {/* VISUAL CONNECTION: Green accent left-border branching directly from parent order card above */}
                    <div className="border-l-2 border-[#1E5631] pl-3.5 sm:pl-4 ml-1 my-3 space-y-3">
                      {/* Status Alert Banner */}
                      {o.status === 'cancelled' && (
                        <div className="p-3 bg-rose-50/80 border border-rose-200/60 rounded-xl text-xs text-rose-800 font-medium space-y-1.5">
                          <div className="flex items-center gap-2 font-bold text-rose-900">
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            <span>This order was cancelled {o.cancelled_by === 'customer' ? 'by you' : 'by store administration'}.</span>
                          </div>

                          {(o.cancelled_by === 'admin' || (o.cancelled_by !== 'customer' && o.cancellation_reason !== 'Cancelled by customer')) && o.cancellation_reason && (
                            <div className="bg-rose-100/80 border border-rose-200 p-2.5 rounded-lg font-medium text-xs text-rose-950 space-y-1">
                              <span className="font-bold text-rose-900 block text-[11px] uppercase font-mono tracking-wider">
                                Reason for cancellation from Store Administration:
                              </span>
                              <p className="text-slate-800 font-sans font-semibold pl-1">{o.cancellation_reason}</p>
                            </div>
                          )}

                          <p className="text-[11px] text-rose-700/90">The ordered items have been returned to active shop inventory.</p>
                        </div>
                      )}

                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold">Detailed Selection</h4>
                      
                      {loadingDetails ? (
                         <div className="space-y-2 py-2 animate-pulse">
                           {[1, 2].map((idx) => (
                             <div key={idx} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
                               <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded bg-slate-200/80 shrink-0" />
                                 <div className="space-y-1.5">
                                   <div className="h-3.5 bg-slate-200 rounded w-28" />
                                   <div className="h-3 bg-slate-200/60 rounded w-16" />
                                 </div>
                               </div>
                               <div className="h-4 bg-slate-200 rounded w-16" />
                             </div>
                           ))}
                         </div>
                      ) : expandedDetails.length === 0 ? (
                        <p className="text-xs text-slate-400 italic font-medium">No items found in this order.</p>
                      ) : (
                        <>
                          {/* BORDERLESS UNBOXED DELIVERY DESTINATION */}
                          {o.delivery_address && (
                            <div className="py-1 text-xs text-slate-700 flex items-center gap-1.5 font-medium">
                              <span className="font-bold text-[#1E5631] shrink-0">📍 Delivery Destination:</span>
                              <span className="text-slate-800">{o.delivery_address}</span>
                            </div>
                          )}

                          {/* BORDERLESS UNBOXED PRODUCT LIST */}
                          <div className="divide-y divide-slate-100 py-1" id="accordion-join-items">
                            {expandedDetails.map((det) => (
                              <div 
                                key={det.detail_id}
                                className="flex items-center justify-between gap-4 text-xs py-2 border-b border-slate-100 last:border-0 last:pb-0 font-medium"
                              >
                                <div className="flex items-center gap-3">
                                  {det.image_url && (
                                    <LazyImage
                                      src={det.image_url}
                                      alt={det.product_name}
                                      className="w-8 h-8 rounded object-cover bg-slate-100"
                                      containerClassName="w-8 h-8 shrink-0"
                                    />
                                  )}
                                  <div>
                                    <span className="text-slate-800 block text-xs font-semibold">{det.product_name}</span>
                                    <span className="text-slate-400 text-[10px] font-mono mt-0.5 block">
                                      NPR {det.unit_price} each
                                    </span>
                                  </div>
                                </div>
                                
                                <div className="text-right">
                                  <span className="text-slate-500 mr-3 sm:mr-4 font-mono text-[11px]">Qty: {det.quantity}</span>
                                  <span className="text-slate-800 font-bold font-mono">
                                    NPR {(det.unit_price * det.quantity).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Receipt Control Buttons for Completed Orders */}
                          {o.status === 'completed' && (
                            <div className="pt-2 flex items-center gap-2 flex-wrap">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenReceipt(o);
                                }}
                                className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-500" />
                                <span>View Receipt</span>
                              </button>
                              
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  try {
                                    const res = await fetch(`/api/orders/my/${o.order_id}`, {
                                      headers: { 'Authorization': `Bearer ${customerToken}` }
                                    });
                                    if (!res.ok) throw new Error();
                                    const data = await res.json();
                                    printReceipt(data.order || o, data.details || []);
                                  } catch {
                                    alert("Failed to fetch printing details.");
                                  }
                                }}
                                className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5 text-slate-500" />
                                <span>Print</span>
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Details Overlay Modal */}
      {receiptModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-fade-in" id="customer-receipt-modal-overlay">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 p-5 sm:p-6 space-y-6 relative animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <button 
                onClick={() => {
                  setReceiptModalOrder(null);
                  setReceiptModalDetails([]);
                }}
                className="min-h-[44px] px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-all active:scale-95 touch-manipulation cursor-pointer"
                title="Back to Order History"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-emerald-600" />
                <span>Back to Orders</span>
              </button>
              <button 
                onClick={() => {
                  setReceiptModalOrder(null);
                  setReceiptModalDetails([]);
                }}
                className="w-9 h-9 flex items-center justify-center border border-slate-100 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-650 transition-all active:scale-95 touch-manipulation cursor-pointer"
                title="Close Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center space-y-2 pb-2">
              <span className="text-[10px] font-mono tracking-wider uppercase text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg font-bold">
                Hamro Bari Direct Trade
              </span>
              <h3 className="font-display font-extrabold text-xl text-slate-900">Official Invoice Receipt</h3>
              <p className="text-xs text-slate-400">Supporting Nepal's family farms & high-altitude groves</p>
            </div>

            {fetchingReceipt ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-3">
                <div className="w-8 h-8 rounded-full border-3 border-slate-100 border-t-emerald-600 animate-spin"></div>
                <span className="text-xs text-slate-400 font-mono">Securing receipt logs...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100/60 font-medium text-left">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-bold block">Order Details</span>
                    <div>Order ID: <span className="font-bold text-slate-800">#{receiptModalOrder.order_id}</span></div>
                    <div>Date: <span className="text-slate-700">{new Date(receiptModalOrder.order_date).toLocaleString()}</span></div>
                    <div>Status: <span className="text-emerald-700 font-bold">Completed (Success)</span></div>
                  </div>
                  <div className="space-y-1.5 border-l border-slate-200/60 pl-4">
                    <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase font-bold block">Customer Info</span>
                    <div>Name: <span className="font-bold text-slate-800">{receiptModalOrder.customer_name || 'Valued Customer'}</span></div>
                    <div>Email: <span className="text-slate-700">{receiptModalOrder.customer_email || 'N/A'}</span></div>
                    <div>Phone: <span className="text-slate-700 font-mono">{receiptModalOrder.customer_phone || 'N/A'}</span></div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block font-bold text-left font-bold">Purchased Harvests</span>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-1 border border-slate-100 rounded-xl p-2.5 bg-slate-50/10">
                    {receiptModalDetails.map((item) => (
                      <div key={item.detail_id} className="flex justify-between items-center text-xs py-2 border-b border-slate-100 last:border-0 last:pb-0 font-semibold text-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-850">{item.product_name || 'Item'}</span>
                          <span className="text-slate-400 font-normal text-[10px]">x{item.quantity}</span>
                        </div>
                        <span className="font-mono text-slate-900">NPR ${(item.unit_price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100 pt-4 text-left">
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono uppercase block font-bold">Payment Method</span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/50 px-2 py-0.5 rounded-md inline-block mt-1 font-mono font-bold">
                      {receiptModalOrder.payment_method || 'Cash on Delivery'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-500 block">Grand Total Paid</span>
                    <span className="text-xl font-display font-black text-slate-950 font-mono">
                      NPR {receiptModalOrder.total_amount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Print & Download Action Triggers */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => printReceipt(receiptModalOrder, receiptModalDetails)}
                    className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-slate-550" />
                    <span>Print Receipt</span>
                  </button>

                  <button
                    onClick={() => downloadReceiptPDF(receiptModalOrder, receiptModalDetails)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:shadow-emerald-99 shadow-emerald-700/10 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelConfirmOrder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-100 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-2xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setCancelConfirmOrder(null)}
                className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 transition-all active:scale-95 touch-manipulation cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-display font-bold text-slate-900">
                Cancel Order #{cancelConfirmOrder.order_id}?
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Are you sure you want to cancel this order? The ordered items will be immediately returned to store inventory and your order status will be updated to <span className="font-semibold text-rose-600">Cancelled</span>.
              </p>
              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between font-mono text-xs text-slate-700">
                <span>Order Total:</span>
                <span className="font-bold text-slate-950">NPR {cancelConfirmOrder.total_amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCancelConfirmOrder(null)}
                disabled={cancellingOrderId === cancelConfirmOrder.order_id}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={executeOrderCancellation}
                disabled={cancellingOrderId === cancelConfirmOrder.order_id}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-rose-600/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {cancellingOrderId === cancelConfirmOrder.order_id ? (
                  <span>Cancelling...</span>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Yes, Cancel Order</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
