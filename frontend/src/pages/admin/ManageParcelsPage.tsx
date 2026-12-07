import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search, Truck, Ban, Archive, Eye } from 'lucide-react';
import { api, formatDate } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export const ManageParcelsPage: React.FC = () => {
  const { user } = useAuth();
  const [parcels, setParcels] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [filters, setFilters] = useState({ q: '', status: '', destination: '', fromDate: '', toDate: '' });
  const [loading, setLoading] = useState(true);

  const [assignModal, setAssignModal] = useState<{ parcel: any; agentId: string; notes: string } | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadParcels = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      if (filters.q) params.q = filters.q;
      if (filters.status) params.status = filters.status;
      if (filters.destination) params.destination = filters.destination;
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;
      const res = await api.get('/internal/parcels', { params });
      setParcels(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load parcels.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParcels();
    api.get('/internal/agents').then((res) => setAgents(res.data)).catch(() => {});
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignModal) return;
    setError('');
    try {
      await api.post('/internal/assignments', {
        parcelId: assignModal.parcel.parcelId,
        agentId: Number(assignModal.agentId),
        notes: assignModal.notes,
      });
      setMessage(`Assigned ${assignModal.parcel.trackingNumber} successfully.`);
      setAssignModal(null);
      loadParcels();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to assign parcel.');
    }
  };

  const handleCancelOrArchive = async (parcel: any, archiveOnly: boolean) => {
    const label = archiveOnly ? 'archive' : 'cancel';
    if (!window.confirm(`Are you sure you want to ${label} parcel ${parcel.trackingNumber}?`)) return;
    setError('');
    try {
      await api.post(`/internal/parcels/${parcel.parcelId}/cancel`, null, { params: { archiveOnly } });
      setMessage(`Parcel ${parcel.trackingNumber} ${archiveOnly ? 'archived' : 'cancelled'}.`);
      loadParcels();
    } catch (err: any) {
      setError(err.response?.data?.error || `Failed to ${label} parcel.`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Package className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">Manage Parcels</h1>
        </div>
        {user?.role !== 'AGENT' && (
          <Link to="/admin/book" className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">
            + New Parcel Booking
          </Link>
        )}
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-status-delivered font-medium">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-status-failed font-medium">
          {error}
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-beige rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
        <input
          placeholder="Tracking ID / Customer..."
          value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          className="px-3 py-2 rounded-lg border border-beige"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="px-3 py-2 rounded-lg border border-beige bg-white"
        >
          <option value="">All Statuses</option>
          {['BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'AT_DESTINATION_HUB', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELIVERY_FAILED', 'RETURN_TO_ORIGIN', 'CANCELLED', 'LOST'].map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <input
          placeholder="Destination City / PIN"
          value={filters.destination}
          onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
          className="px-3 py-2 rounded-lg border border-beige"
        />
        <input
          type="date"
          value={filters.fromDate}
          onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
          className="px-3 py-2 rounded-lg border border-beige"
        />
        <input
          type="date"
          value={filters.toDate}
          onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
          className="px-3 py-2 rounded-lg border border-beige"
        />
        <button
          onClick={loadParcels}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white font-semibold"
        >
          <Search className="w-3.5 h-3.5" /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy text-white uppercase tracking-wider">
              <tr>
                <th className="px-3.5 py-3">Tracking ID</th>
                <th className="px-3.5 py-3">Sender</th>
                <th className="px-3.5 py-3">Receiver</th>
                <th className="px-3.5 py-3">Destination</th>
                <th className="px-3.5 py-3">Weight</th>
                <th className="px-3.5 py-3">Booked</th>
                <th className="px-3.5 py-3">Status</th>
                <th className="px-3.5 py-3">Agent</th>
                <th className="px-3.5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-stone-500">Loading parcels...</td></tr>
              ) : parcels.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-stone-500">No parcels match your filters.</td></tr>
              ) : (
                parcels.map((p) => (
                  <tr key={p.parcelId} className="hover:bg-ivory/60">
                    <td className="px-3.5 py-3 font-mono font-bold text-navy">{p.trackingNumber}</td>
                    <td className="px-3.5 py-3">{p.sender?.fullName}</td>
                    <td className="px-3.5 py-3">{p.receiver?.fullName}</td>
                    <td className="px-3.5 py-3">{p.destinationCity} ({p.destinationPin})</td>
                    <td className="px-3.5 py-3">{p.weightKg} kg</td>
                    <td className="px-3.5 py-3">{formatDate(p.bookingDate)}</td>
                    <td className="px-3.5 py-3"><StatusBadge status={p.currentStatus} /></td>
                    <td className="px-3.5 py-3">{p.currentAgent?.fullName || 'Unassigned'}</td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/admin/track?id=${p.trackingNumber}`}
                          title="View Details"
                          className="p-1.5 rounded border border-beige hover:bg-ivory text-navy"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        {user?.role !== 'AGENT' && !['DELIVERED', 'CANCELLED', 'LOST'].includes(p.currentStatus) && (
                          <>
                            <button
                              onClick={() => setAssignModal({ parcel: p, agentId: p.currentAgent?.agentId ? String(p.currentAgent.agentId) : '', notes: '' })}
                              title="Assign Agent"
                              className="p-1.5 rounded border border-beige hover:bg-ivory text-navy"
                            >
                              <Truck className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleCancelOrArchive(p, false)}
                              title="Cancel Parcel"
                              className="p-1.5 rounded border border-beige hover:bg-red-50 text-status-failed"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {user?.role !== 'AGENT' && (
                          <button
                            onClick={() => handleCancelOrArchive(p, true)}
                            title="Archive Parcel"
                            className="p-1.5 rounded border border-beige hover:bg-ivory text-stone-600"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Agent Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleAssign} className="bg-white rounded-xl border border-beige p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="font-serif text-lg font-bold text-navy">
              Assign Agent — {assignModal.parcel.trackingNumber}
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Select Delivery Agent *</label>
              <select
                required
                value={assignModal.agentId}
                onChange={(e) => setAssignModal({ ...assignModal, agentId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-beige text-sm bg-white"
              >
                <option value="">-- Choose Agent --</option>
                {agents
                  .filter((a) => a.employmentStatus === 'ACTIVE')
                  .map((a) => (
                    <option key={a.agentId} value={a.agentId}>
                      {a.fullName} ({a.assignedArea})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Assignment Notes</label>
              <input
                value={assignModal.notes}
                onChange={(e) => setAssignModal({ ...assignModal, notes: e.target.value })}
                placeholder="Optional instructions..."
                className="w-full px-3 py-2 rounded-lg border border-beige text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAssignModal(null)} className="px-4 py-2 rounded-lg border border-beige text-xs">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">
                Save Assignment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
