import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { TrackingTimeline } from '../../components/TrackingTimeline';
import { useAuth } from '../../context/AuthContext';

const ALL_STATUSES = [
  'PICKED_UP',
  'IN_TRANSIT',
  'AT_DESTINATION_HUB',
  'OUT_FOR_DELIVERY',
  'DELIVERY_FAILED',
  'RETURN_TO_ORIGIN',
  'CANCELLED',
  'LOST',
];

const AGENT_STATUSES = ['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERY_FAILED'];

export const StatusUpdatesPage: React.FC = () => {
  const { user } = useAuth();
  const [parcels, setParcels] = useState<any[]>([]);
  const [selectedTracking, setSelectedTracking] = useState('');
  const [selectedParcel, setSelectedParcel] = useState<any>(null);
  const [statusCode, setStatusCode] = useState('IN_TRANSIT');
  const [location, setLocation] = useState('');
  const [remarks, setRemarks] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadParcels = async () => {
    try {
      const res = await api.get('/internal/parcels');
      setParcels(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Unable to load parcels.');
    }
  };

  useEffect(() => {
    loadParcels();
  }, []);

  const loadParcelDetail = async (tracking: string) => {
    setSelectedTracking(tracking);
    if (!tracking) {
      setSelectedParcel(null);
      return;
    }
    const res = await api.get(`/internal/parcels/track/${encodeURIComponent(tracking)}`);
    setSelectedParcel(res.data);
    setLocation(res.data.currentLocation || '');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParcel) return;
    setError('');
    setMessage('');
    try {
      const res = await api.patch(`/internal/parcels/${selectedParcel.parcelId}/status`, {
        statusCode,
        location,
        remarks,
      });
      setSelectedParcel(res.data);
      setRemarks('');
      setMessage(`Updated ${selectedParcel.trackingNumber} to ${statusCode}.`);
      loadParcels();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update status.');
    }
  };

  const allowedStatuses = user?.role === 'AGENT' ? AGENT_STATUSES : ALL_STATUSES;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <RefreshCw className="w-6 h-6 text-gold" />
        <h1 className="font-serif text-2xl font-bold text-navy">Tracking History &amp; Status Updates</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleUpdate} className="lg:col-span-5 bg-white border border-beige rounded-xl p-5 shadow-sm space-y-4 h-fit">
          <h2 className="font-serif text-lg font-bold text-navy">Record New Tracking Event</h2>
          {message && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-status-delivered">{message}</div>}
          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-status-failed">{error}</div>}

          <div>
            <label className="block text-xs font-semibold mb-1">Select Parcel *</label>
            <select
              required
              value={selectedTracking}
              onChange={(e) => loadParcelDetail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm bg-white font-mono"
            >
              <option value="">-- Select Parcel --</option>
              {parcels.map((p) => (
                <option key={p.parcelId} value={p.trackingNumber}>
                  {p.trackingNumber} ({p.currentStatus}) — {p.destinationCity}
                </option>
              ))}
            </select>
            {parcels.length === 0 && !error && (
              <p className="text-[11px] text-status-pending mt-1">
                {user?.role === 'AGENT'
                  ? 'No parcels assigned to you yet. Ask Courier Staff to assign a parcel to you in Manage Parcels.'
                  : 'No active parcels found.'}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">New Status *</label>
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm bg-white"
            >
              {allowedStatuses.map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <p className="text-[11px] text-stone-500 mt-1">
              Note: Marking a parcel DELIVERED requires submitting Proof of Delivery.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Current Location / Hub *</label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru Sorting Hub"
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Remarks</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Operational notes for this scan..."
              className="w-full px-3 py-2 rounded-lg border border-beige text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedParcel}
            className="w-full py-2.5 rounded-lg bg-navy text-white text-sm font-semibold hover:bg-navy-light disabled:opacity-50"
          >
            Append Tracking Event
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-beige rounded-xl p-5 shadow-sm">
          {selectedParcel ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-beige pb-3">
                <div>
                  <div className="font-mono font-bold text-lg text-navy">{selectedParcel.trackingNumber}</div>
                  <div className="text-xs text-stone-500">
                    {selectedParcel.sender?.city} → {selectedParcel.destinationCity}
                  </div>
                </div>
                <StatusBadge status={selectedParcel.currentStatus} />
              </div>
              <TrackingTimeline currentStatus={selectedParcel.currentStatus} timeline={selectedParcel.timeline || []} />
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-stone-400">
              Select a parcel on the left to inspect its append-only tracking history and add a new checkpoint.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
