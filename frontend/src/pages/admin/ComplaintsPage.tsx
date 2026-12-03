import React, { useEffect, useState } from 'react';
import { MessageSquareWarning } from 'lucide-react';
import { api, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';

export const ComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [updateForm, setUpdateForm] = useState({ status: 'IN_PROGRESS', priority: 'MEDIUM', resolutionRemarks: '' });

  const load = async () => {
    const params: any = {};
    if (q) params.q = q;
    if (statusFilter) params.status = statusFilter;
    const res = await api.get('/internal/complaints', { params });
    setComplaints(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const openManage = (c: any) => {
    setSelected(c);
    setUpdateForm({
      status: c.status,
      priority: c.priority,
      resolutionRemarks: c.resolutionRemarks || '',
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await api.patch(`/internal/complaints/${selected.complaintId}`, updateForm);
    setSelected(null);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5">
        <MessageSquareWarning className="w-6 h-6 text-gold" />
        <h1 className="font-serif text-2xl font-bold text-navy">Complaint Management</h1>
      </div>

      <div className="bg-white border border-beige rounded-xl p-4 flex flex-wrap gap-3 shadow-sm text-xs">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search ticket, tracking ID, or reporter..."
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-beige"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-beige bg-white"
        >
          <option value="">All Statuses</option>
          {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'].map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <button onClick={load} className="px-5 py-2 rounded-lg bg-navy text-white font-semibold">
          Filter
        </button>
      </div>

      <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy text-white uppercase">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Tracking ID</th>
                <th className="px-4 py-3">Reporter</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {complaints.map((c) => (
                <tr key={c.complaintId} className="hover:bg-ivory/60">
                  <td className="px-4 py-3 font-mono font-bold text-navy">{c.ticketNumber}</td>
                  <td className="px-4 py-3 font-mono">{c.trackingNumber || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{c.reporterName}</div>
                    <div className="text-stone-500">{c.reporterContact}</div>
                  </td>
                  <td className="px-4 py-3">{c.category.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 font-semibold">{c.priority}</td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 text-stone-500">{formatDateTime(c.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => openManage(c)} className="text-navy font-semibold hover:underline">
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleUpdate} className="bg-white rounded-xl border border-beige p-6 max-w-lg w-full space-y-4 shadow-xl text-sm">
            <h3 className="font-serif text-lg font-bold text-navy">
              Manage Ticket {selected.ticketNumber}
            </h3>
            <p className="text-xs text-stone-600 bg-ivory p-3 rounded-lg border border-beige">{selected.description}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select value={updateForm.status} onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                  {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Priority</label>
                <select value={updateForm.priority} onChange={(e) => setUpdateForm({ ...updateForm, priority: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                  {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Resolution Remarks</label>
              <textarea
                rows={3}
                value={updateForm.resolutionRemarks}
                onChange={(e) => setUpdateForm({ ...updateForm, resolutionRemarks: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-beige"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 rounded-lg border border-beige text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">Save Update</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
