import React, { useState } from 'react';
import { Layers, RefreshCw, Download, Search } from 'lucide-react';
import { api, downloadCsv, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';

export const InternalBulkTrackPage: React.FC = () => {
  const [input, setInput] = useState('CPT-2026-A7K921\nCPT-2026-B4M812\nCPT-2026-C9P305\nCPT-2026-D2X619\nCPT-2026-E5R108');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runBulk = async () => {
    const ids = Array.from(new Set(input.split(/[\s,;\n]+/).map((s) => s.trim().toUpperCase()).filter(Boolean)));
    if (ids.length === 0) {
      setError('Enter at least one tracking ID.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/internal/parcels/bulk-track', { trackingNumbers: ids });
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Bulk track failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!data?.results?.length) return;
    const rows = data.results.map((r: any) => ({
      trackingNumber: r.trackingNumber,
      sender: r.sender?.fullName,
      receiver: r.receiver?.fullName,
      destinationCity: r.destinationCity,
      currentStatus: r.currentStatus,
      currentLocation: r.currentLocation,
      updatedAt: r.updatedAt,
    }));
    downloadCsv('bulk-tracking-results.csv', rows);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-beige rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <Layers className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl font-bold text-navy">Staff Bulk Tracking</h1>
        </div>
        <textarea
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="mt-3 w-full p-3 rounded-lg border border-beige font-mono text-sm"
          placeholder="Enter up to 50 tracking IDs..."
        />
        {error && <p className="text-xs text-status-failed mt-2">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={runBulk} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">
            <Search className="w-3.5 h-3.5" /> {loading ? 'Tracking...' : 'Track All'}
          </button>
          <button onClick={runBulk} disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-beige text-xs font-medium">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          {data?.results?.length > 0 && (
            <button onClick={handleExport} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold text-navy-dark text-xs font-semibold">
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          )}
        </div>
      </div>

      {data && (
        <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-beige text-xs flex flex-wrap gap-4">
            <span>Requested: <strong>{data.requestedCount}</strong></span>
            <span className="text-status-delivered">Found: <strong>{data.foundCount}</strong></span>
            <span className="text-status-failed">Not Found: <strong>{data.notFoundCount}</strong></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy text-white uppercase">
                <tr>
                  <th className="px-4 py-3">Tracking ID</th>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Receiver</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Last Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {data.results.map((r: any) => (
                  <tr key={r.trackingNumber}>
                    <td className="px-4 py-3 font-mono font-bold text-navy">{r.trackingNumber}</td>
                    <td className="px-4 py-3">{r.sender?.fullName}</td>
                    <td className="px-4 py-3">{r.receiver?.fullName}</td>
                    <td className="px-4 py-3">{r.destinationCity}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.currentStatus} /></td>
                    <td className="px-4 py-3">{r.currentLocation}</td>
                    <td className="px-4 py-3 text-stone-500">{formatDateTime(r.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
