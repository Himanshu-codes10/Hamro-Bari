import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, Shield, Package, ShoppingBag, LogOut, ArrowRight, Pencil, Check, ShieldCheck, AlertCircle } from 'lucide-react';
import { AuthUser, Order } from '../types.js';

interface CustomerProfileDrawerProps {
  onClose: () => void;
  customer: AuthUser | null;
  customerToken: string | null;
  onLogoutCustomer: () => void;
  onGoToOrders: () => void;
  onUpdateCustomer?: (updatedUser: AuthUser) => void;
  onSwitchToAdmin?: () => void;
  isAdmin?: boolean;
}

// Utility function to convert names to clean Title Case
function toTitleCase(str: string | undefined | null): string {
  if (!str) return 'Valued Customer';
  return str
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function CustomerProfileDrawer({
  onClose,
  customer,
  customerToken,
  onLogoutCustomer,
  onGoToOrders,
  onUpdateCustomer,
  onSwitchToAdmin,
  isAdmin = false
}: CustomerProfileDrawerProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(false);

  // Editable Fields State
  const [isEditingPhone, setIsEditingPhone] = useState<boolean>(false);
  const [phoneInput, setPhoneInput] = useState<string>(customer?.phone || '');

  const [isEditingAddress, setIsEditingAddress] = useState<boolean>(false);
  const [addressInput, setAddressInput] = useState<string>(customer?.address || '');

  const [savingField, setSavingField] = useState<boolean>(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  // Sync state if customer prop updates
  useEffect(() => {
    if (customer) {
      setPhoneInput(customer.phone || '');
      setAddressInput(customer.address || '');
    }
  }, [customer]);

  // Fetch customer orders for summary statistics
  useEffect(() => {
    if (customerToken) {
      setLoadingOrders(true);
      fetch('/api/orders/my', {
        headers: { 'Authorization': `Bearer ${customerToken}` }
      })
        .then(async res => {
          if (!res.ok) return [];
          const contentType = res.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            return res.json();
          }
          return [];
        })
        .then((data: Order[]) => {
          if (Array.isArray(data)) {
            setOrders(data);
          }
        })
        .catch(err => console.error("Error loading profile drawer orders", err))
        .finally(() => setLoadingOrders(false));
    }
  }, [customerToken]);

  const totalSpent = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.total_amount || 0), 0);

  const formattedName = toTitleCase(customer?.name);
  const displayId = customer?.id ? `#HB-${customer.id}` : '';

  const hasAdminPrivileges = Boolean(isAdmin);

  // Function to save profile updates to backend
  const handleSaveProfile = async (fieldToSave: 'phone' | 'address') => {
    if (!customerToken) return;

    try {
      setSavingField(true);
      setUpdateError(null);
      setUpdateSuccess(null);

      const payload = {
        name: customer?.name || '',
        email: customer?.email || '',
        phone: fieldToSave === 'phone' ? phoneInput.trim() : (customer?.phone || ''),
        address: fieldToSave === 'address' ? addressInput.trim() : (customer?.address || '')
      };

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${customerToken}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update contact details.');
      }

      if (data.user && onUpdateCustomer) {
        onUpdateCustomer(data.user);
      }

      setUpdateSuccess(`${fieldToSave === 'phone' ? 'Phone number' : 'Delivery address'} updated successfully!`);
      if (fieldToSave === 'phone') setIsEditingPhone(false);
      if (fieldToSave === 'address') setIsEditingAddress(false);

      setTimeout(() => setUpdateSuccess(null), 3000);
    } catch (err: any) {
      console.error(err);
      setUpdateError(err.message || 'Error saving changes.');
    } finally {
      setSavingField(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end pt-16" id="customer-profile">
      {/* Dark overlay backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 transition-opacity animate-fade-in"
        onClick={onClose}
        id="profile-drawer-backdrop"
      />

      {/* Slide-over Panel */}
      <div 
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto z-10 animate-slide-in-right pb-20 md:pb-0"
        id="customer-profile-drawer-panel"
      >
        <div>
          {/* Customer Main Banner */}
          <div className="relative p-6 bg-gradient-to-br from-emerald-900 via-[#1E5631] to-teal-900 text-white space-y-4">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer active:scale-95 touch-manipulation shadow-2xs"
              aria-label="Close Profile Drawer"
              id="close-profile-drawer-button"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-emerald-950/40 border-2 border-emerald-400/40 shrink-0">
                {formattedName ? formattedName[0].toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display font-extrabold text-lg text-white truncate capitalize">
                    {formattedName}
                  </h3>
                </div>
                <p className="text-xs text-emerald-200/90 truncate mt-0.5">{customer?.email || customer?.username_or_email}</p>
                <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-800/80 text-emerald-100 text-[10px] font-bold border border-emerald-600">
                  <Shield className="w-3 h-3 text-emerald-300" />
                  <span>Verified Customer Account</span>
                </div>
              </div>
            </div>

            {/* Account Quick Metrics Bento Row */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-emerald-950/50 border border-emerald-700/50 rounded-2xl">
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider font-mono block">Orders</span>
                <p className="text-lg font-black text-white mt-0.5">{orders.length}</p>
              </div>
              <div className="p-3 bg-emerald-950/50 border border-emerald-700/50 rounded-2xl">
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider font-mono block">Total Spent</span>
                <p className="text-lg font-black text-emerald-200 mt-0.5">NPR {totalSpent.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* CUSTOMER DETAILS & EDITABLE FIELDS */}
          <div className="p-6 space-y-5" id="profile-drawer-details">
            {updateSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 font-medium animate-fade-in">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{updateSuccess}</span>
              </div>
            )}

            {updateError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2 font-medium animate-fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{updateError}</span>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-3">Account Details</h4>
              
              <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                
                {/* Full Name (Title Cased) */}
                <div className="py-3.5 flex items-center gap-3.5">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#1E5631] shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">Full Name</span>
                    <p className="text-xs font-extrabold text-slate-800 mt-0.5 capitalize">{formattedName}</p>
                  </div>
                </div>

                {/* Email Address */}
                <div className="py-3.5 flex items-center gap-3.5">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#1E5631] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">Email Address</span>
                    <p className="text-xs font-extrabold text-slate-800 mt-0.5 truncate">{customer?.email || customer?.username_or_email || 'Not specified'}</p>
                  </div>
                </div>

                {/* Phone Number (Editable) */}
                <div className="py-3.5 flex items-start gap-3.5 relative">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#1E5631] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pr-12">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">Phone Number</span>
                    
                    {isEditingPhone ? (
                      <div className="mt-1.5 space-y-2">
                        <input
                          type="text"
                          inputMode="tel"
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="98XXXXXXXX"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-emerald-500 rounded-lg focus:outline-none text-slate-900 font-mono"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveProfile('phone')}
                            disabled={savingField}
                            className="px-2.5 py-1 bg-[#1E5631] hover:bg-[#164323] text-white text-[10px] font-bold rounded-md transition cursor-pointer flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingPhone(false);
                              setPhoneInput(customer?.phone || '');
                            }}
                            className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-medium rounded-md transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs font-extrabold text-slate-800 mt-0.5 font-mono">
                        {customer?.phone ? `+977 ${customer.phone}` : 'Not provided'}
                      </p>
                    )}
                  </div>

                  {!isEditingPhone && (
                    <button
                      type="button"
                      onClick={() => setIsEditingPhone(true)}
                      className="absolute top-3.5 right-0 p-1.5 text-slate-400 hover:text-[#1E5631] hover:bg-emerald-50 rounded-lg transition cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                      title="Edit Phone Number"
                      id="edit-profile-phone-btn"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                  )}
                </div>

                {/* Default Delivery Address (Editable) */}
                <div className="py-3.5 flex items-start gap-3.5 relative">
                  <div className="p-2 rounded-xl bg-emerald-50 text-[#1E5631] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pr-12">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">Default Delivery Address</span>
                    
                    {isEditingAddress ? (
                      <div className="mt-1.5 space-y-2">
                        <textarea
                          rows={2}
                          value={addressInput}
                          onChange={(e) => setAddressInput(e.target.value)}
                          placeholder="Enter delivery address..."
                          className="w-full p-2 text-xs bg-white border border-emerald-500 rounded-lg focus:outline-none text-slate-900 font-medium"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveProfile('address')}
                            disabled={savingField}
                            className="px-2.5 py-1 bg-[#1E5631] hover:bg-[#164323] text-white text-[10px] font-bold rounded-md transition cursor-pointer flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingAddress(false);
                              setAddressInput(customer?.address || '');
                            }}
                            className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-medium rounded-md transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs font-bold text-slate-700 mt-0.5 leading-relaxed">
                        {customer?.address || 'Kathmandu, Nepal'}
                      </p>
                    )}
                  </div>

                  {!isEditingAddress && (
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(true)}
                      className="absolute top-3.5 right-3.5 p-1.5 text-slate-400 hover:text-[#1E5631] hover:bg-emerald-50 rounded-lg transition cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                      title="Edit Delivery Address"
                      id="edit-profile-address-btn"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                  )}
                </div>

                {/* Account ID & Clean Status Badge */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white border border-slate-200 text-[#1E5631] shrink-0">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">Account Status</span>
                      <p className="text-xs font-bold text-slate-800 mt-0.5 font-mono">
                        {displayId} • <span className="text-emerald-700 font-sans font-extrabold">Active Member</span>
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-lg uppercase tracking-wider font-mono">
                    {customer?.role || 'Customer'}
                  </span>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-5 border-t border-slate-100 bg-slate-50/90 space-y-2.5 sticky bottom-0 z-20 pb-safe">
          {/* Admin Navigation Toggle Button for Admin users */}
          {hasAdminPrivileges && onSwitchToAdmin && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToAdmin();
              }}
              className="w-full min-h-[44px] py-3 px-4 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-500 touch-manipulation"
              id="drawer-switch-to-admin-button"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Switch to Admin Suite 🛡️</span>
              <ArrowRight className="w-4 h-4 ml-auto" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToOrders();
            }}
            className="w-full min-h-[44px] py-3 px-4 bg-[#1E5631] hover:bg-[#164323] active:scale-95 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 touch-manipulation"
            id="drawer-view-orders-button"
          >
            <Package className="w-4 h-4" />
            <span>View My Orders & History</span>
            <ArrowRight className="w-4 h-4 ml-auto" />
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogoutCustomer();
            }}
            className="w-full min-h-[44px] py-2.5 px-4 bg-white hover:bg-rose-50 active:scale-95 text-rose-700 font-bold text-xs rounded-xl border border-rose-200/80 transition-all cursor-pointer flex items-center justify-center gap-2 touch-manipulation"
            id="drawer-logout-button"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out Account</span>
          </button>
        </div>
      </div>
    </div>
  );
}
