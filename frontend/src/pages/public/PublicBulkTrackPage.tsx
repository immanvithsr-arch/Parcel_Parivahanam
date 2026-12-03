import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, RefreshCw, Trash2, Search } from 'lucide-react';
import { api, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';

export const PublicBulkTrackPage: React.FC = () => {
  const [rawInput, setRawInput] = useState('CPT-2026-A7K921\nCPT-2026-B4M812\nCPT-2026-C9P305\nCPT-2026-D2X619');
  const [response, setResponse] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const parseIds = (text: string) =>
    text
      .split(/[\s,;\n]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

  const handleTrackAll = async () => {
    const ids = Array.from(new Set(parseIds(rawInput)));
    if (ids.length === 0) {
      setError('Please enter at least one tracking ID.');
      return;
    }
    if (ids.length > 50) {
      setError('Maximum 50 tracking IDs are allowed per request.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/public/bulk-track', { trackingNumbers: ids });
      setResponse(res.data);
      setStatusFilter('ALL');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Bulk tracking failed.');
    } finally {
      setLoading(false);
    }
  };

  const filteredResults =
    response?.results?.filter((r: any) => statusFilter === 'ALL' || r.currentStatus === statusFilter) || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <Layers className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">Bulk Shipment Tracking</h1>
        </div>
        <p className="text-sm text-stone-600 mt-1">
          Enter up to 50 Parsal-Parivahanam tracking numbers separated by commas, spaces, or new lines.
        </p>

        <textarea
          rows={4}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="CPT-2026-A7K921, CPT-2026-B4M812..."
          className="mt-4 w-full p-3.5 rounded-lg border border-beige bg-ivory/40 focus:outline-none focus:border-navy font-mono text-sm"
        />

        {error && <p className="text-xs text-status-failed font-medium mt-2">{error}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={handleTrackAll}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy text-white text-sm font-semibold hover:bg-navy-light disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Tracking...' : 'Track All'}
          </button>
          <button
            onClick={handleTrackAll}
            disabled={loading || !rawInput.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-beige text-sm font-medium text-charcoal hover:bg-ivory"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh All
          </button>
          <button
            onClick={() => {
              setRawInput('');
              setResponse(null);
              setError('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-beige text-sm font-medium text-stone-600 hover:bg-ivory"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>
      </div>

      {response && (
        <div className="space-y-5">
          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-beige rounded-xl p-4">
              <div className="text-xs text-stone-500">Requested IDs</div>
              <div className="text-2xl font-bold text-navy mt-1">{response.requestedCount}</div>
            </div>
            <div className="bg-white border border-beige rounded-xl p-4">
              <div className="text-xs text-stone-500">Found Shipments</div>
              <div className="text-2xl font-bold text-status-delivered mt-1">{response.foundCount}</div>
            </div>
            <div className="bg-white border border-beige rounded-xl p-4">
              <div className="text-xs text-stone-500">Not Found</div>
              <div className="text-2xl font-bold text-status-failed mt-1">{response.notFoundCount}</div>
            </div>
          </div>

          {response.notFoundIds?.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-status-pending">
              <span className="font-semibold">Not found IDs:</span>{' '}
              <span className="font-mono">{response.notFoundIds.join(', ')}</span>
            </div>
          )}

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {['ALL', ...Array.from(new Set<string>(response.results.map((r: any) => r.currentStatus)))].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  statusFilter === st
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-charcoal border-beige hover:bg-ivory'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredResults.map((item: any) => (
              <div key={item.trackingNumber} className="bg-white border border-beige rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono font-bold text-navy text-base">{item.trackingNumber}</div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {item.originCity} → {item.destinationCity} ({item.serviceType})
                    </div>
                  </div>
                  <StatusBadge status={item.currentStatus} />
                </div>
                <div className="text-xs text-charcoal space-y-1 border-t border-beige pt-3">
                  <div><span className="text-stone-500">Current Location:</span> {item.currentLocation}</div>
                  <div><span className="text-stone-500">Last Updated:</span> {formatDateTime(item.lastUpdatedAt)}</div>
                </div>
                <div className="pt-1">
                  <Link
                    to={`/track/${item.trackingNumber}`}
                    className="text-xs font-semibold text-navy hover:underline"
                  >
                    View Full Timeline →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
