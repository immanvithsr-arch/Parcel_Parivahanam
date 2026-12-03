import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquareWarning, Phone, Mail, MapPin, Search, CheckCircle2 } from 'lucide-react';
import { api, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';

export const ContactComplaintsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [settings, setSettings] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    reporterName: '',
    reporterContact: '',
    trackingNumber: searchParams.get('tracking') || '',
    category: 'DELAYED_DELIVERY',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<any>(null);
  const [formError, setFormError] = useState('');

  const [lookupTicket, setLookupTicket] = useState('');
  const [lookupTracking, setLookupTracking] = useState('');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    api.get('/public/settings').then((res) => setSettings(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    setCreatedTicket(null);
    try {
      const res = await api.post('/public/complaints', form);
      setCreatedTicket(res.data);
      setForm({ reporterName: '', reporterContact: '', trackingNumber: '', category: 'DELAYED_DELIVERY', description: '' });
    } catch (err: any) {
      setFormError(err.response?.data?.error || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    try {
      const res = await api.get('/public/complaints/lookup', {
        params: { ticketNumber: lookupTicket, trackingNumber: lookupTracking },
      });
      setLookupResult(res.data);
    } catch (err: any) {
      setLookupError(err.response?.data?.error || 'No matching ticket found.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Submit Complaint */}
      <div className="lg:col-span-7 bg-white border border-beige rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-1">
          <MessageSquareWarning className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl font-bold text-navy">Submit a Complaint or Inquiry</h1>
        </div>
        <p className="text-sm text-stone-600 mb-5">
          Provide your parcel tracking reference and issue details to receive a support ticket number.
        </p>

        {createdTicket && (
          <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-status-delivered shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-status-delivered">Complaint Registered</div>
              <p className="text-xs text-charcoal mt-1">
                Ticket Number: <span className="font-mono font-bold text-navy">{createdTicket.ticketNumber}</span>
              </p>
              <p className="text-xs text-stone-600 mt-0.5">{createdTicket.message}</p>
            </div>
          </div>
        )}

        {formError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-status-failed">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.reporterName}
                onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-beige text-sm focus:outline-none focus:border-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Phone or Email *</label>
              <input
                type="text"
                required
                value={form.reporterContact}
                onChange={(e) => setForm({ ...form, reporterContact: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-beige text-sm focus:outline-none focus:border-navy"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Tracking Number</label>
              <input
                type="text"
                value={form.trackingNumber}
                onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })}
                placeholder="e.g. CPT-2026-A7K921"
                className="w-full px-3 py-2 rounded-lg border border-beige text-sm font-mono focus:outline-none focus:border-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-beige text-sm bg-white focus:outline-none focus:border-navy"
              >
                <option value="DELAYED_DELIVERY">Delayed Delivery</option>
                <option value="DAMAGED_PARCEL">Damaged Parcel</option>
                <option value="MISSING_PARCEL">Missing Parcel</option>
                <option value="INCORRECT_DELIVERY">Incorrect Delivery</option>
                <option value="ADDRESS_ISSUE">Address Issue</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1">Description *</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the issue clearly..."
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm focus:outline-none focus:border-navy"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-lg bg-navy text-white text-sm font-semibold hover:bg-navy-light disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>

      {/* Right: Contact Info + Ticket Status Lookup */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-navy text-white rounded-xl p-6 border border-gold/40 space-y-3">
          <h2 className="font-serif text-xl font-bold">Customer Support Desk</h2>
          <div className="text-xs text-stone-300 space-y-2.5 pt-1">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold-light shrink-0 mt-0.5" />
              <span>{settings.HEAD_OFFICE_ADDRESS || '14 Heritage Logistics Enclave, Devanahalli, Bengaluru - 562110'}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gold-light shrink-0" />
              <span>{settings.SUPPORT_PHONE || '+91-80-4120-7890'}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gold-light shrink-0" />
              <span>{settings.SUPPORT_EMAIL || 'support@parsalparivahanam.in'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-beige rounded-xl p-6 shadow-sm space-y-4">
          <h2 className="font-serif text-lg font-bold text-navy">Check Complaint Status</h2>
          <p className="text-xs text-stone-500">
            Verify both your Ticket Number and Tracking Number to view complaint progress.
          </p>
          <form onSubmit={handleLookup} className="space-y-3">
            <input
              type="text"
              required
              value={lookupTicket}
              onChange={(e) => setLookupTicket(e.target.value)}
              placeholder="Ticket Number (e.g. TKT-2026-1042)"
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm font-mono"
            />
            <input
              type="text"
              required
              value={lookupTracking}
              onChange={(e) => setLookupTracking(e.target.value)}
              placeholder="Tracking Number (e.g. CPT-2026-D2X619)"
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm font-mono"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gold text-navy-dark font-semibold text-sm hover:bg-gold-light"
            >
              <Search className="w-4 h-4" />
              Check Status
            </button>
          </form>

          {lookupError && <p className="text-xs text-status-failed">{lookupError}</p>}
          {lookupResult && (
            <div className="p-4 rounded-lg bg-ivory border border-beige space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-navy">{lookupResult.ticketNumber}</span>
                <StatusBadge status={lookupResult.status} />
              </div>
              <div>Category: {lookupResult.category.replace(/_/g, ' ')}</div>
              <div>Filed: {formatDateTime(lookupResult.createdAt)}</div>
              {lookupResult.resolutionRemarks && (
                <div className="pt-1 border-t border-beige text-charcoal">
                  <span className="font-semibold">Resolution:</span> {lookupResult.resolutionRemarks}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
