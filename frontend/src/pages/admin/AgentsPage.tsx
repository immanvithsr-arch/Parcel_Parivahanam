import React, { useEffect, useState } from 'react';
import { Truck, Plus } from 'lucide-react';
import { api } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';

const emptyAgent = { fullName: '', phone: '', email: '', vehicleNumber: '', assignedArea: '', employmentStatus: 'ACTIVE' };

export const AgentsPage: React.FC = () => {
  const [agents, setAgents] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ ...emptyAgent });
  const [assignedParcels, setAssignedParcels] = useState<{ agent: any; parcels: any[] } | null>(null);

  const load = async (query = q) => {
    const res = await api.get('/internal/agents', { params: { q: query } });
    setAgents(res.data);
  };

  useEffect(() => {
    load('');
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await api.put(`/internal/agents/${editing.agentId}`, form);
    } else {
      await api.post('/internal/agents', form);
    }
    setShowModal(false);
    load();
  };

  const handleDeactivate = async (a: any) => {
    if (!window.confirm(`Deactivate delivery agent ${a.fullName}?`)) return;
    await api.patch(`/internal/agents/${a.agentId}/deactivate`);
    load();
  };

  const viewAssigned = async (a: any) => {
    const res = await api.get(`/internal/agents/${a.agentId}/parcels`);
    setAssignedParcels({ agent: a, parcels: res.data });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Truck className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl font-bold text-navy">Delivery Agent Management</h1>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm({ ...emptyAgent });
            setShowModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Agent
        </button>
      </div>

      <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy text-white uppercase">
              <tr>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Vehicle No.</th>
                <th className="px-4 py-3">Assigned Area</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {agents.map((a) => (
                <tr key={a.agentId} className="hover:bg-ivory/60">
                  <td className="px-4 py-3 font-semibold text-navy">{a.fullName}</td>
                  <td className="px-4 py-3">{a.phone}</td>
                  <td className="px-4 py-3 font-mono">{a.vehicleNumber}</td>
                  <td className="px-4 py-3">{a.assignedArea}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${a.employmentStatus === 'ACTIVE' ? 'bg-emerald-50 text-status-delivered' : 'bg-stone-100 text-stone-500'}`}>
                      {a.employmentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-3">
                    <button onClick={() => viewAssigned(a)} className="text-navy hover:underline">Assigned Parcels</button>
                    <button
                      onClick={() => {
                        setEditing(a);
                        setForm({
                          fullName: a.fullName,
                          phone: a.phone,
                          email: a.email || '',
                          vehicleNumber: a.vehicleNumber,
                          assignedArea: a.assignedArea,
                          employmentStatus: a.employmentStatus,
                        });
                        setShowModal(true);
                      }}
                      className="text-navy hover:underline"
                    >
                      Edit
                    </button>
                    {a.employmentStatus === 'ACTIVE' && (
                      <button onClick={() => handleDeactivate(a)} className="text-status-failed hover:underline">
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-xl border border-beige p-6 max-w-md w-full space-y-3 shadow-xl text-sm">
            <h3 className="font-serif text-lg font-bold text-navy">{editing ? 'Edit Agent' : 'Add Delivery Agent'}</h3>
            <input required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input required placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input required placeholder="Vehicle Number *" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige font-mono" />
            <input required placeholder="Assigned Area *" value={form.assignedArea} onChange={(e) => setForm({ ...form, assignedArea: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            {editing && (
              <select value={form.employmentStatus} onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_LEAVE">ON_LEAVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-beige text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}

      {assignedParcels && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-beige p-6 max-w-xl w-full space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-navy">Assigned Parcels — {assignedParcels.agent.fullName}</h3>
              <button onClick={() => setAssignedParcels(null)} className="text-xs text-stone-500">Close</button>
            </div>
            {assignedParcels.parcels.length === 0 ? (
              <p className="text-xs text-stone-500">No active parcels assigned.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                {assignedParcels.parcels.map((p) => (
                  <div key={p.parcelId} className="p-3 rounded-lg bg-ivory border border-beige flex justify-between items-center">
                    <div>
                      <div className="font-mono font-bold text-navy">{p.trackingNumber}</div>
                      <div className="text-stone-500">{p.receiver?.fullName} · {p.destinationCity}</div>
                    </div>
                    <StatusBadge status={p.currentStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
