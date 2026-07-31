import React, { useState, useEffect } from 'react';
import { X, Phone, Mail, MapPin, Clock, MessageSquare, Send, CheckCircle2, Sparkles, PhoneCall, ExternalLink } from 'lucide-react';
import { AuthUser, ContactSettings } from '../types.js';

interface ContactUsModalProps {
  isOpen?: boolean;
  onClose: () => void;
  contactData?: ContactSettings | null;
  customer: AuthUser | null;
  onShowToast?: (msg: string) => void;
}

export default function ContactUsModal({
  isOpen = true,
  onClose,
  contactData: initialContactData,
  customer,
  onShowToast
}: ContactUsModalProps) {
  const [contactData, setContactData] = useState<ContactSettings | null>(initialContactData || null);
  const [name, setName] = useState<string>(customer?.name || '');
  const [contactInfo, setContactInfo] = useState<string>(customer?.email || customer?.phone || '');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [sentSuccess, setSentSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialContactData) {
      setContactData(initialContactData);
    } else {
      fetch('/api/contact-settings')
        .then(res => res.ok ? res.json() : null)
        .then(data => { if (data) setContactData(data); })
        .catch(err => console.error("Error fetching contact settings in modal", err));
    }
  }, [initialContactData]);

  // Sync defaults if customer state updates
  useEffect(() => {
    if (customer) {
      if (!name) setName(customer.name || '');
      if (!contactInfo) setContactInfo(customer.email || customer.phone || '');
    }
  }, [customer]);

  if (!isOpen) return null;

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactInfo.trim() || !message.trim()) {
      setErrorMsg("Please fill out your name, contact email or phone number, and message.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email_or_phone: contactInfo.trim(),
          email: contactInfo.trim(),
          message: message.trim(),
          timestamp: new Date().toISOString()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry.');
      }

      setSentSuccess(true);
      if (onShowToast) {
        onShowToast("Message sent successfully!");
      }
      setName('');
      setContactInfo('');
      setMessage('');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error submitting inquiry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const phoneHref = contactData?.phone ? `tel:${contactData.phone.replace(/\s+/g, '')}` : 'tel:+9779841234567';
  const mailHref = contactData?.email ? `mailto:${contactData.email}` : 'mailto:support@hamrobari.com';
  const whatsappNum = contactData?.whatsapp || contactData?.phone || '+9779841234567';
  const whatsappHref = `https://wa.me/${whatsappNum.replace(/[^0-9]/g, '')}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 pt-16 pb-20 md:pb-4 overflow-y-auto animate-fade-in" id="contact-us-modal-backdrop">
      <div 
        className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] animate-slide-up"
        id="contact-us-modal-card"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#1E5631] to-emerald-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-white leading-tight">
                📞 Get in Touch with Hamro Bari
              </h3>
              <p className="text-xs text-emerald-100/90 font-medium">Direct support from our mountain agriculture hubs</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all cursor-pointer active:scale-95 touch-manipulation"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Dynamic Info List (Clean inline icon-plus-text layout without nested boxes) */}
          <div className="divide-y divide-slate-100 border-t border-b border-slate-100" id="contact-dynamic-info-cards">
            
            {/* Phone */}
            <a
              href={phoneHref}
              className="py-3.5 hover:bg-slate-50 transition-all group cursor-pointer flex items-center gap-3.5 px-1"
              id="contact-info-phone-link"
            >
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Phone className="w-4 h-4" />
              </div>
              <div className="overflow-hidden flex-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 font-mono tracking-wider block">Store Phone</span>
                <span className="text-xs font-bold text-slate-900 block truncate group-hover:text-emerald-800 transition-colors">
                  {contactData?.phone || 'Loading phone...'}
                </span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 shrink-0" />
            </a>

            {/* Email */}
            <a
              href={mailHref}
              className="py-3.5 hover:bg-slate-50 transition-all group cursor-pointer flex items-center gap-3.5 px-1"
              id="contact-info-email-link"
            >
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl shrink-0 group-hover:scale-105 transition-transform">
                <Mail className="w-4 h-4" />
              </div>
              <div className="overflow-hidden flex-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 font-mono tracking-wider block">Support Email</span>
                <span className="text-xs font-bold text-slate-900 block truncate group-hover:text-emerald-800 transition-colors">
                  {contactData?.email || 'Loading email...'}
                </span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 shrink-0" />
            </a>

            {/* Physical Address */}
            <div className="py-3.5 flex items-start gap-3.5 px-1" id="contact-info-address-card">
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="overflow-hidden flex-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 font-mono tracking-wider block">Physical Location</span>
                <span className="text-xs font-bold text-slate-900 block leading-snug">
                  {contactData?.address || 'Loading address...'}
                </span>
              </div>
            </div>

            {/* Hours */}
            <div className="py-3.5 flex items-start gap-3.5 px-1" id="contact-info-hours-card">
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="overflow-hidden flex-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 font-mono tracking-wider block">Operating Hours</span>
                <span className="text-xs font-bold text-slate-900 block leading-snug">
                  {contactData?.hours || 'Loading hours...'}
                </span>
              </div>
            </div>
          </div>

          {/* WhatsApp Direct Line Option */}
          {contactData?.whatsapp && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl flex items-center justify-between transition-all cursor-pointer shadow-sm group px-4"
              id="contact-info-whatsapp-link"
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-emerald-200 group-hover:scale-110 transition-transform" />
                <div>
                  <span className="text-xs font-bold block">Chat with Us on WhatsApp</span>
                  <span className="text-[10px] text-emerald-200 font-mono">{contactData.whatsapp}</span>
                </div>
              </div>
              <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl group-hover:bg-white/30 transition-colors">
                Open WhatsApp →
              </span>
            </a>
          )}

          {/* Quick Inquiry Form */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200/60 pb-3">
              <MessageSquare className="w-4 h-4 text-[#1E5631]" />
              <h4 className="font-display font-bold text-sm text-slate-900">Send Us a Direct Message</h4>
            </div>

            {sentSuccess ? (
              <div className="p-4 bg-emerald-100/80 border border-emerald-300 rounded-2xl text-center space-y-2 animate-fade-in" id="inquiry-success-message">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <h5 className="font-bold text-emerald-950 text-sm">Inquiry Received!</h5>
                <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                  Thank you for reaching out, <strong className="text-emerald-950">{name}</strong>. Our customer response team will inspect your request and respond to <strong className="text-emerald-950">{contactInfo}</strong> as soon as possible.
                </p>
                <button
                  type="button"
                  onClick={() => setSentSuccess(false)}
                  className="mt-2 px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3.5" id="quick-inquiry-form">
                {errorMsg && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium text-center">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sita Gurung"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-none text-slate-800 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Email Address or Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. sita@example.com or +977 9801234567"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-none text-slate-800 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold mb-1">
                    Your Message / Product Inquiry <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe how we can assist you with your organic produce order, sourcing, or bulk dispatches..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:outline-none text-slate-800 font-medium resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] py-3 bg-[#1E5631] hover:bg-[#164323] active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 touch-manipulation"
                  id="send-inquiry-button"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
