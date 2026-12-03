import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Calendar, Package, AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { api, formatDate, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { TrackingTimeline } from '../../components/TrackingTimeline';

export const PublicTrackPage: React.FC = () => {
  const { trackingNumber: paramId } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(paramId || '');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTracking = async (id: string) => {
    const cleaned = id.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await api.get(`/public/track/${encodeURIComponent(cleaned)}`);
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Shipment not found. Please verify your tracking number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramId) {
      setInput(paramId);
      fetchTracking(paramId);
    }
  }, [paramId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a valid tracking number.');
      return;
    }
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">Track Your Shipment</h1>
        <p className="text-sm text-stone-600 mt-1">
          Enter your Parsal-Parivahanam tracking ID to view live status and checkpoint history.
        </p>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. CPT-2026-A7K921"
              className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-beige bg-ivory/40 focus:outline-none focus:border-navy font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-lg bg-navy text-white font-semibold text-sm hover:bg-navy-light disabled:opacity-60"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3 text-status-failed">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-sm">Tracking Record Unavailable</div>
            <p className="text-xs mt-1">{error}</p>
          </div>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-beige">
              <div>
                <div className="text-xs uppercase tracking-wider text-stone-500">Tracking Number</div>
                <div className="font-mono text-xl font-bold text-navy mt-0.5">{data.trackingNumber}</div>
              </div>
              <StatusBadge status={data.currentStatus} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-sm">
              <div>
                <div className="text-xs text-stone-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Route
                </div>
                <div className="font-semibold text-charcoal mt-0.5">
                  {data.originCity} ({data.originPin}) → {data.destinationCity} ({data.destinationPin})
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500 flex items-center gap-1">
                  <Package className="w-3.5 h-3.5" /> Current Location
                </div>
                <div className="font-semibold text-charcoal mt-0.5">{data.currentLocation}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Expected Delivery
                </div>
                <div className="font-semibold text-charcoal mt-0.5">
                  {data.expectedDeliveryDate ? formatDate(data.expectedDeliveryDate) : 'Not specified'}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Last Updated</div>
                <div className="font-semibold text-charcoal mt-0.5">{formatDateTime(data.lastUpdatedAt)}</div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-beige text-xs text-stone-500 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-gold" />
              Customer phone numbers, emails, and street addresses are masked on public tracking for privacy protection.
            </div>
          </div>

          {/* Delivery Confirmation */}
          {data.deliveryConfirmation && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-status-delivered shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-status-delivered">Delivery Confirmed</div>
                <p className="text-xs text-charcoal mt-1">
                  Delivered on {formatDateTime(data.deliveryConfirmation.deliveredAt)} · Proof Type:{' '}
                  {data.deliveryConfirmation.proofType.replace(/_/g, ' ')} · Received by:{' '}
                  {data.deliveryConfirmation.relationshipToReceiver}
                </p>
              </div>
            </div>
          )}

          {/* Failed Attempts */}
          {data.attempts && data.attempts.length > 0 && (
            <div className="bg-white border border-beige rounded-xl p-5 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-navy mb-3">Delivery Attempts</h2>
              <div className="space-y-2">
                {data.attempts.map((att: any) => (
                  <div key={att.attemptNumber} className="p-3 rounded-lg bg-ivory/70 border border-beige text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-semibold text-navy">Attempt #{att.attemptNumber}:</span>{' '}
                      <span className="font-medium">{att.attemptResult.replace(/_/g, ' ')}</span>
                      {att.failureReason && <span className="text-stone-600"> — {att.failureReason}</span>}
                    </div>
                    <div className="text-stone-500">
                      {formatDateTime(att.attemptAt)}
                      {att.nextAttemptDate && ` · Next attempt: ${formatDate(att.nextAttemptDate)}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
            <h2 className="font-serif text-xl font-bold text-navy mb-4">Shipment Timeline</h2>
            <TrackingTimeline currentStatus={data.currentStatus} timeline={data.timeline || []} />
          </div>

          <div className="text-center text-xs text-stone-500">
            Need help with this shipment?{' '}
            <Link to={`/contact?tracking=${data.trackingNumber}`} className="text-navy font-semibold hover:underline">
              Submit a support ticket
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
