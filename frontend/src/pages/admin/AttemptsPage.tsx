import React, { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { api, formatDate, formatDateTime } from '../../lib/api';

export const AttemptsPage: React.FC = () => {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [parcels, setParcels] = useState<any[]>([]);
  const [form, setForm] = useState({
    trackingNumber: '',
    attemptResult: 'CUSTOMER_UNAVAILABLE',
    failureReason: '',
    remarks: '',
    nextAttemptDate: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const [attRes, pRes] = await Promise.all([api.get('/internal/attempts'), api.get('/internal/parcels')]);
    setAttempts(attRes.data);
    setParcels(pRes.data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/internal/attempts', form);
      setMessage(`Delivery attempt recorded for ${form.trackingNumber}.`);
      setForm({ trackingNumber: '', attemptResult: 'CUSTOMER_UNAVAILABLE', failureReason: '', remarks: '', nextAttemptDate: '' });
      load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to record attempt.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <ClipboardCheck className="w-6 h-6 text-gold" />
        <h1 className="font-serif text-2xl font-bold text-navy">Delivery Attempts</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-4 bg-white border border-beige rounded-xl p-5 shadow-sm space-y-3 h-fit text-sm">
          <h2 className="font-serif text-lg font-bold text-navy">Log Delivery Attempt</h2>
          {message && <div className="p-2.5 rounded bg-emerald-50 text-status-delivered text-xs">{message}</div>}
          {error && <div className="p-2.5 rounded bg-red-50 text-status-failed text-xs">{error}</div>}

          <select
            required
            value={form.trackingNumber}
            onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-beige bg-white font-mono"
          >
            <option value="">-- Select Parcel --</option>
            {parcels
              .filter((p) => !['DELIVERED', 'CANCELLED', 'LOST'].includes(p.currentStatus))
              .map((p) => (
                <option key={p.parcelId} value={p.trackingNumber}>
                  {p.trackingNumber} ({p.destinationCity})
                </option>
              ))}
          </select>

          <select
            value={form.attemptResult}
            onChange={(e) => setForm({ ...form, attemptResult: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-beige bg-white"
          >
            <option value="CUSTOMER_UNAVAILABLE">Customer Unavailable</option>
            <option value="INCORRECT_ADDRESS">Incorrect Address</option>
            <option value="CUSTOMER_REFUSED">Customer Refused</option>
            <option value="OTHER">Other</option>
            <option value="SUCCESSFUL">Successful</option>
          </select>

          <input
            placeholder="Failure reason (if unsuccessful)"
            value={form.failureReason}
            onChange={(e) => setForm({ ...form, failureReason: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-beige"
          />

          <div>
            <label className="block text-xs text-stone-500 mb-1">Next Attempt Date</label>
            <input
              type="date"
              value={form.nextAttemptDate}
              onChange={(e) => setForm({ ...form, nextAttemptDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-beige"
            />
          </div>

          <textarea
            rows={2}
            placeholder="Remarks"
            value={form.remarks}
            onChange={(e) => setForm({ ...form, remarks: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-beige"
          />

          <button type="submit" className="w-full py-2.5 rounded-lg bg-navy text-white font-semibold">
            Record Attempt
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy text-white uppercase">
                <tr>
                  <th className="px-4 py-3">Tracking ID</th>
                  <th className="px-4 py-3">Attempt #</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Agent</th>
                  <th className="px-4 py-3">Next Attempt</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {attempts.map((a) => (
                  <tr key={a.attemptId}>
                    <td className="px-4 py-3 font-mono font-bold text-navy">{a.trackingNumber}</td>
                    <td className="px-4 py-3">#{a.attemptNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{a.attemptResult.replace(/_/g, ' ')}</div>
                      {a.failureReason && <div className="text-stone-500">{a.failureReason}</div>}
                    </td>
                    <td className="px-4 py-3">{a.agentName}</td>
                    <td className="px-4 py-3">{formatDate(a.nextAttemptDate)}</td>
                    <td className="px-4 py-3 text-stone-500">{formatDateTime(a.attemptAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
