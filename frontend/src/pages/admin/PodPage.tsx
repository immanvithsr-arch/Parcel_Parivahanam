import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';

export const PodPage: React.FC = () => {
  const [parcels, setParcels] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [agentId, setAgentId] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [relationship, setRelationship] = useState('Self');
  const [proofType, setProofType] = useState('RECIPIENT_CONFIRMATION');
  const [remarks, setRemarks] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const [pRes, aRes] = await Promise.all([api.get('/internal/parcels'), api.get('/internal/agents')]);
    setParcels(pRes.data.filter((p: any) => !['DELIVERED', 'CANCELLED', 'LOST'].includes(p.currentStatus)));
    setAgents(aRes.data.filter((a: any) => a.employmentStatus === 'ACTIVE'));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setResult(null);
    try {
      const fd = new FormData();
      fd.append('trackingNumber', trackingNumber);
      if (agentId) fd.append('agentId', agentId);
      fd.append('recipientName', recipientName);
      fd.append('relationshipToReceiver', relationship);
      fd.append('proofType', proofType);
      if (remarks) fd.append('remarks', remarks);
      if (file) fd.append('evidenceFile', file);

      const res = await api.post('/internal/pod', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
      setTrackingNumber('');
      setRecipientName('');
      setRemarks('');
      setFile(null);
      load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit Proof of Delivery.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="w-6 h-6 text-gold" />
        <h1 className="font-serif text-2xl font-bold text-navy">Proof of Delivery (POD)</h1>
      </div>

      {result && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-xs">
          <CheckCircle2 className="w-5 h-5 text-status-delivered shrink-0" />
          <div>
            <div className="font-bold text-status-delivered text-sm">
              Delivery Confirmed — {result.trackingNumber}
            </div>
            <p className="text-charcoal mt-1">
              Parcel marked DELIVERED, POD recorded for {result.recipientName}, and active assignment closed.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-status-failed font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-beige rounded-xl p-6 shadow-sm space-y-4 text-sm">
        <div>
          <label className="block text-xs font-semibold mb-1">Select Active Parcel *</label>
          <select
            required
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-beige bg-white font-mono"
          >
            <option value="">-- Select Parcel --</option>
            {parcels.map((p) => (
              <option key={p.parcelId} value={p.trackingNumber}>
                {p.trackingNumber} — {p.receiver?.fullName} ({p.destinationCity})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Recipient Name *</label>
            <input
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Person who received parcel"
              className="w-full px-3 py-2 rounded-lg border border-beige"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Relationship to Receiver *</label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-beige bg-white"
            >
              <option>Self</option>
              <option>Family Member</option>
              <option>Colleague / Reception</option>
              <option>Security / Neighbour</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Proof Type *</label>
            <select
              value={proofType}
              onChange={(e) => setProofType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-beige bg-white"
            >
              <option value="RECIPIENT_CONFIRMATION">Recipient Confirmation</option>
              <option value="SIGNATURE">Signature</option>
              <option value="PHOTO">Photo</option>
              <option value="OTP_CONFIRMATION_RECORD">OTP Confirmation Record</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Delivery Agent (optional if assigned)</label>
            <select
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-beige bg-white"
            >
              <option value="">-- Use Assigned / Current Agent --</option>
              {agents.map((a) => (
                <option key={a.agentId} value={a.agentId}>{a.fullName}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Evidence Attachment (JPG, PNG, WEBP, PDF — max 5MB)</label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-xs border border-beige rounded-lg p-2 bg-ivory/40"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Delivery Remarks</label>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Handover notes..."
            className="w-full px-3 py-2 rounded-lg border border-beige"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-lg bg-status-delivered text-white font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Confirm Delivery & Save POD'}
        </button>
      </form>
    </div>
  );
};
