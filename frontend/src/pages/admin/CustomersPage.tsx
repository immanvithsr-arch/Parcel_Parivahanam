import React, { useEffect, useState } from 'react';
import { Users, Search, UserPlus, Eye, UserX } from 'lucide-react';
import { api, formatDate } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';

const emptyForm = { fullName: '', phone: '', email: '', address: '', city: '', district: '', state: '', pinCode: '' };

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [showModal, setShowModal] = useState(false);
  const [parcelsModal, setParcelsModal] = useState<{ customer: any; parcels: any[] } | null>(null);

  const load = async (query = q) => {
    const res = await api.get('/internal/customers', { params: { q: query } });
    setCustomers(res.data);
  };

  useEffect(() => {
    load('');
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (c: any) => {
    setEditing(c);
    setForm({
      fullName: c.fullName,
      phone: c.phone,
      email: c.email || '',
      address: c.address,
      city: c.city,
      district: c.district,
      state: c.state,
      pinCode: c.pinCode,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await api.put(`/internal/customers/${editing.customerId}`, form);
    } else {
      await api.post('/internal/customers', form);
    }
    setShowModal(false);
    load();
  };

  const handleDeactivate = async (c: any) => {
    if (!window.confirm(`Deactivate customer ${c.fullName}?`)) return;
    await api.patch(`/internal/customers/${c.customerId}/deactivate`);
    load();
  };

  const viewParcels = async (c: any) => {
    const res = await api.get(`/internal/customers/${c.customerId}/parcels`);
    setParcelsModal({ customer: c, parcels: res.data });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Users className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl font-bold text-navy">Customer Management</h1>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">
          <UserPlus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(q);
        }}
        className="bg-white border border-beige rounded-xl p-4 flex gap-3 shadow-sm"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, phone, city, or PIN code..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-beige text-sm"
          />
        </div>
        <button type="submit" className="px-5 py-2 rounded-lg bg-navy text-white text-xs font-semibold">
          Search
        </button>
      </form>

      <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy text-white uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">City / State</th>
                <th className="px-4 py-3">PIN</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {customers.map((c) => (
                <tr key={c.customerId} className="hover:bg-ivory/60">
                  <td className="px-4 py-3 font-mono">#{c.customerId}</td>
                  <td className="px-4 py-3 font-semibold text-navy">{c.fullName}</td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3">{c.city}, {c.state}</td>
                  <td className="px-4 py-3 font-mono">{c.pinCode}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${c.isActive ? 'bg-emerald-50 text-status-delivered' : 'bg-stone-100 text-stone-500'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    <button onClick={() => viewParcels(c)} className="text-navy hover:underline inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> Parcels
                    </button>
                    <button onClick={() => openEdit(c)} className="text-navy hover:underline">Edit</button>
                    {c.isActive && (
                      <button onClick={() => handleDeactivate(c)} className="text-status-failed hover:underline inline-flex items-center gap-1">
                        <UserX className="w-3.5 h-3.5" /> Deactivate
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
          <form onSubmit={handleSave} className="bg-white rounded-xl border border-beige p-6 max-w-lg w-full space-y-3 shadow-xl">
            <h3 className="font-serif text-lg font-bold text-navy">{editing ? 'Edit Customer' : 'Add Customer'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="Address *" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="District *" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="State *" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="PIN Code *" value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} className="px-3 py-2 rounded-lg border border-beige font-mono" />
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-beige text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}

      {parcelsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-beige p-6 max-w-2xl w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-navy">Parcels for {parcelsModal.customer.fullName}</h3>
              <button onClick={() => setParcelsModal(null)} className="text-xs text-stone-500">Close</button>
            </div>
            {parcelsModal.parcels.length === 0 ? (
              <p className="text-xs text-stone-500">No parcels linked to this customer.</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                {parcelsModal.parcels.map((p) => (
                  <div key={p.parcelId} className="p-3 rounded-lg bg-ivory border border-beige flex items-center justify-between">
                    <div>
                      <div className="font-mono font-bold text-navy">{p.trackingNumber}</div>
                      <div className="text-stone-500">{p.sender?.city} → {p.destinationCity} · {formatDate(p.bookingDate)}</div>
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
