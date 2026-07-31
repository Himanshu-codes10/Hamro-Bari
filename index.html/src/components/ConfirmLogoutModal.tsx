import React from 'react';
import { LogOut, X, AlertTriangle, ShieldAlert } from 'lucide-react';

interface ConfirmLogoutModalProps {
  isOpen: boolean;
  type: 'customer' | 'admin' | null;
  userName?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmLogoutModal({
  isOpen,
  type,
  userName,
  onClose,
  onConfirm
}: ConfirmLogoutModalProps) {
  if (!isOpen || !type) return null;

  const isAdmin = type === 'admin';

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 animate-fade-in"
      id="confirm-logout-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 text-center space-y-5 animate-scale-up"
        id="confirm-logout-modal-card"
      >
        {/* Close trigger top right */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-all cursor-pointer active:scale-95 touch-manipulation"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon Banner */}
        <div className="pt-2">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto shadow-xs border ${
            isAdmin 
              ? 'bg-amber-50 border-amber-200 text-amber-600' 
              : 'bg-rose-50 border-rose-100 text-rose-600'
          }`}>
            {isAdmin ? <ShieldAlert className="w-7 h-7" /> : <LogOut className="w-7 h-7" />}
          </div>
        </div>

        {/* Title & Body */}
        <div className="space-y-2">
          <h3 className="font-display font-extrabold text-lg text-slate-900 tracking-tight">
            {isAdmin ? 'Exit Admin Suite?' : 'Confirm Log Out'}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            {isAdmin ? (
              <>Are you sure you want to exit the <strong>Hamro Bari Admin Suite</strong>? Active administrative operations will end.</>
            ) : (
              <>Are you sure you want to log out of your <strong>Hamro Bari Account</strong>? You will need to sign in again to place orders and track delivery.</>
            )}
          </p>

          {userName && (
            <div className="pt-1">
              <span className="inline-block bg-slate-50 border border-slate-200 px-3 py-1 rounded-full text-[11px] font-mono font-semibold text-slate-700">
                User: {userName}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-1/2 min-h-[44px] py-2.5 px-4 bg-slate-100 hover:bg-slate-200/80 active:scale-95 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer touch-manipulation"
            id="confirm-logout-cancel-btn"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`w-1/2 min-h-[44px] py-2.5 px-4 text-white text-xs font-extrabold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation ${
              isAdmin
                ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-800/15'
                : 'bg-rose-600 hover:bg-rose-500 shadow-rose-800/15'
            }`}
            id="confirm-logout-proceed-btn"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isAdmin ? 'Exit Suite' : 'Yes, Log Out'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
