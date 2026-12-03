import React, { useEffect, useState } from 'react';
import { Settings, UserPlus } from 'lucide-react';
import { api, formatDateTime } from '../../lib/api';

export const SettingsUsersPage: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [tab, setTab] = useState<'users' | 'settings' | 'audit'>('users');

  const [newUser, setNewUser] = useState({ username: '', password: '', fullName: '', email: '', phone: '', role: 'STAFF' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAll = async () => {
    const [uRes, sRes, lRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/settings'),
      api.get('/admin/audit-logs'),
    ]);
    setUsers(uRes.data);
    const map: Record<string, string> = {};
    sRes.data.forEach((s: any) => {
      map[s.settingKey] = s.settingValue;
    });
    setSettings(map);
    setLogs(lRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.post('/admin/users', newUser);
      setMsg(`User ${newUser.username} created.`);
      setNewUser({ username: '', password: '', fullName: '', email: '', phone: '', role: 'STAFF' });
      loadAll();
    } catch (e: any) {
      setErr(e.response?.data?.error || 'Failed to create user.');
    }
  };

  const toggleUserActive = async (u: any) => {
    await api.put(`/admin/users/${u.userId}`, { isActive: !u.isActive });
    loadAll();
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put('/admin/settings', settings);
    setMsg('Application settings saved.');
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <Settings className="w-6 h-6 text-gold" />
        <h1 className="font-serif text-2xl font-bold text-navy">User Management &amp; Settings</h1>
      </div>

      <div className="flex gap-2 border-b border-beige pb-2">
        {[
          { id: 'users', label: 'Staff & Agent Accounts' },
          { id: 'settings', label: 'Application Settings' },
          { id: 'audit', label: 'Audit Logs' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold ${
              tab === t.id ? 'bg-navy text-white' : 'bg-white border border-beige text-charcoal'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-status-delivered">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-status-failed">{err}</div>}

      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateUser} className="lg:col-span-4 bg-white border border-beige rounded-xl p-5 shadow-sm space-y-3 h-fit text-sm">
            <div className="flex items-center gap-2 font-serif text-lg font-bold text-navy">
              <UserPlus className="w-5 h-5 text-gold" /> Add Staff / Agent
            </div>
            <input required placeholder="Username *" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input required type="password" placeholder="Password (min 6 chars) *" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input required placeholder="Full Name *" value={newUser.fullName} onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input required type="email" placeholder="Email *" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <input required placeholder="Phone *" value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
              <option value="STAFF">STAFF</option>
              <option value="AGENT">AGENT</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-navy text-white font-semibold">Create User</button>
          </form>

          <div className="lg:col-span-8 bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy text-white uppercase">
                <tr>
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {users.map((u) => (
                  <tr key={u.userId}>
                    <td className="px-4 py-3 font-mono font-bold text-navy">{u.username}</td>
                    <td className="px-4 py-3">{u.fullName}</td>
                    <td className="px-4 py-3 font-semibold">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${u.isActive ? 'bg-emerald-50 text-status-delivered' : 'bg-stone-100 text-stone-500'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-500">{formatDateTime(u.lastLoginAt)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleUserActive(u)} className="text-navy hover:underline font-semibold">
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={saveSettings} className="bg-white border border-beige rounded-xl p-6 shadow-sm max-w-2xl space-y-4 text-sm">
          {Object.entries(settings).map(([key, val]) => (
            <div key={key}>
              <label className="block text-xs font-mono font-semibold text-navy mb-1">{key}</label>
              <input
                value={val}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-beige"
              />
            </div>
          ))}
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-navy text-white text-xs font-semibold">
            Save Application Settings
          </button>
        </form>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy text-white uppercase">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {logs.map((l) => (
                <tr key={l.logId}>
                  <td className="px-4 py-2.5 text-stone-500">{formatDateTime(l.createdAt)}</td>
                  <td className="px-4 py-2.5 font-mono font-semibold text-navy">{l.username}</td>
                  <td className="px-4 py-2.5 font-semibold">{l.action}</td>
                  <td className="px-4 py-2.5 font-mono">{l.entityType} {l.entityId}</td>
                  <td className="px-4 py-2.5 text-stone-600">{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
