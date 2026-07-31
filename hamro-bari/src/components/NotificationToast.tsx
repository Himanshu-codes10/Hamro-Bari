import React, { useEffect } from 'react';
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  Package, 
  Truck, 
  XCircle, 
  X, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

export interface NotificationToastItem {
  id: string;
  orderId: number;
  oldStatus?: string;
  newStatus: string;
  message: string;
  timestamp: Date;
  totalAmount?: number;
}

interface NotificationToastProps {
  toasts: NotificationToastItem[];
  onDismiss: (id: string) => void;
  onViewOrder?: (orderId: number) => void;
}

export default function NotificationToast({
  toasts,
  onDismiss,
  onViewOrder
}: NotificationToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div 
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full px-4 pointer-events-none"
      id="notification-toast-container"
    >
      {toasts.map((toast) => (
        <ToastSingleItem 
          key={toast.id} 
          toast={toast} 
          onDismiss={onDismiss} 
          onViewOrder={onViewOrder} 
        />
      ))}
    </div>
  );
}

interface ToastSingleItemProps {
  key?: string;
  toast: NotificationToastItem;
  onDismiss: (id: string) => void;
  onViewOrder?: (orderId: number) => void;
}

function ToastSingleItem({
  toast,
  onDismiss,
  onViewOrder
}: ToastSingleItemProps) {
  // Auto dismiss after 7 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 7000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return {
          bg: 'bg-emerald-900 text-white border-emerald-700',
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
          title: 'Order Completed & Delivered!',
          accentColor: 'text-emerald-400'
        };
      case 'processing':
        return {
          bg: 'bg-slate-900 text-white border-sky-800',
          badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
          icon: <Truck className="w-5 h-5 text-sky-400 shrink-0" />,
          title: 'Order Status Update',
          accentColor: 'text-sky-400'
        };
      case 'cancelled':
        return {
          bg: 'bg-slate-900 text-white border-rose-800',
          badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          icon: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
          title: 'Order Cancelled',
          accentColor: 'text-rose-400'
        };
      default:
        return {
          bg: 'bg-slate-900 text-white border-amber-800',
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: <Clock className="w-5 h-5 text-amber-400 shrink-0" />,
          title: 'Order Pending Confirmation',
          accentColor: 'text-amber-400'
        };
    }
  };

  const config = getStatusConfig(toast.newStatus);
  const formattedTime = toast.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div 
      className={`pointer-events-auto p-4 rounded-2xl border shadow-xl transition-all transform animate-slide-up hover:scale-[1.01] ${config.bg}`}
      id={`toast-item-${toast.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-white/10 border border-white/10 shrink-0">
            {config.icon}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold font-display text-white tracking-tight">
                {config.title}
              </span>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
                #{toast.orderId}
              </span>
            </div>
            
            <p className="text-xs text-slate-300 mt-1 font-medium leading-snug">
              {toast.message}
            </p>

            {toast.totalAmount !== undefined && (
              <p className="text-[11px] font-mono text-slate-400 mt-1">
                Amount: <span className="text-white font-bold">NPR {toast.totalAmount.toLocaleString()}</span>
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => onDismiss(toast.id)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          title="Dismiss notification"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
        <span className="text-slate-400 font-mono text-[10px] flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" />
          <span>Real-time update • {formattedTime}</span>
        </span>

        {onViewOrder && (
          <button
            onClick={() => {
              onViewOrder(toast.orderId);
              onDismiss(toast.id);
            }}
            className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors cursor-pointer group"
          >
            <span>View Details</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>
    </div>
  );
}
