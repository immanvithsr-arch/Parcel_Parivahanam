import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Printer } from 'lucide-react';
import { api, formatDate, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { TrackingTimeline } from '../../components/TrackingTimeline';

export const InternalTrackPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('id') || 'CPT-2026-A7K921');
  const [parcel, setParcel] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/internal/parcels/track/${encodeURIComponent(id.trim().toUpperCase())}`);
      setParcel(res.data);
    } catch (err: any) {
      setParcel(null);
      setError(err.response?.data?.error || 'Parcel not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setQuery(id);
      lookup(id);
    } else {
      lookup(query);
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ id: query.trim().toUpperCase() });
  };

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-beige rounded-xl p-5 shadow-sm">
        <h1 className="font-serif text-2xl font-bold text-navy">Internal Shipment Tracking</h1>
        <form onSubmit={handleSearch} className="mt-3 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Tracking ID..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-beige font-mono text-sm"
            />
          </div>
          <button type="submit" disabled={loading} className="px-5 py-2 rounded-lg bg-navy text-white text-sm font-semibold">
            {loading ? 'Searching...' : 'Track'}
          </button>
          {parcel && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-beige text-sm font-medium"
            >
              <Printer className="w-4 h-4" /> Print Label / Receipt
            </button>
          )}
        </form>
      </div>

      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-status-failed">{error}</div>}

      {parcel && (
        <div className="space-y-6">
          <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-beige pb-4">
              <div>
                <div className="text-xs text-stone-500">Tracking Number</div>
                <div className="font-mono text-2xl font-bold text-navy">{parcel.trackingNumber}</div>
              </div>
              <StatusBadge status={parcel.currentStatus} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-xs">
              <div className="p-3.5 rounded-lg bg-ivory/70 border border-beige space-y-1">
                <div className="font-bold text-navy uppercase">Sender</div>
                <div className="font-semibold text-sm">{parcel.sender.fullName}</div>
                <div>{parcel.sender.address}</div>
                <div>{parcel.sender.city}, {parcel.sender.state} - {parcel.sender.pinCode}</div>
                <div>Ph: {parcel.sender.phone}</div>
              </div>
              <div className="p-3.5 rounded-lg bg-ivory/70 border border-beige space-y-1">
                <div className="font-bold text-navy uppercase">Receiver</div>
                <div className="font-semibold text-sm">{parcel.receiver.fullName}</div>
                <div>{parcel.receiver.address}</div>
                <div>{parcel.receiver.city}, {parcel.receiver.state} - {parcel.receiver.pinCode}</div>
                <div>Ph: {parcel.receiver.phone}</div>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-lg bg-ivory/70 border border-beige">
                <div className="space-y-1">
                  <div><span className="text-stone-500">Weight:</span> <strong>{parcel.weightKg} kg</strong></div>
                  <div><span className="text-stone-500">Booked:</span> {formatDate(parcel.bookingDate)}</div>
                  <div><span className="text-stone-500">Expected:</span> {formatDate(parcel.expectedDeliveryDate)}</div>
                  <div><span className="text-stone-500">Location:</span> <strong>{parcel.currentLocation}</strong></div>
                  <div><span className="text-stone-500">Agent:</span> {parcel.currentAgent?.fullName || 'Unassigned'}</div>
                </div>
                {parcel.qrCodeDataUrl && (
                  <img src={parcel.qrCodeDataUrl} alt="QR" className="w-24 h-24 border border-beige rounded bg-white p-1" />
                )}
              </div>
            </div>
          </div>

          {parcel.proofOfDelivery && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-xs space-y-1">
              <div className="font-bold text-status-delivered text-sm">Proof of Delivery Recorded</div>
              <div>Recipient: <strong>{parcel.proofOfDelivery.recipientName}</strong> ({parcel.proofOfDelivery.relationshipToReceiver})</div>
              <div>Proof Type: {parcel.proofOfDelivery.proofType} · Delivered At: {formatDateTime(parcel.proofOfDelivery.deliveredAt)}</div>
              <div>Agent: {parcel.proofOfDelivery.agentName}</div>
              {parcel.proofOfDelivery.remarks && <div>Remarks: {parcel.proofOfDelivery.remarks}</div>}
            </div>
          )}

          <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-navy mb-4">Complete Tracking History</h2>
            <TrackingTimeline currentStatus={parcel.currentStatus} timeline={parcel.timeline || []} />
          </div>
        </div>
      )}
    </div>
  );
};
