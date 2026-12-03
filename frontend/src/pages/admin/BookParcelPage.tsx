import React, { useEffect, useState } from 'react';
import { PackagePlus, Printer, CheckCircle2, RotateCcw } from 'lucide-react';
import { api, formatDateTime } from '../../lib/api';

const emptyParty = {
  customerId: '',
  fullName: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  district: '',
  state: '',
  pinCode: '',
};

export const BookParcelPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [sender, setSender] = useState({ ...emptyParty });
  const [receiver, setReceiver] = useState({ ...emptyParty });
  const [parcelInfo, setParcelInfo] = useState({
    parcelType: 'Documents',
    description: '',
    weightKg: '1.00',
    expectedDeliveryDate: '',
    serviceType: 'STANDARD',
    destinationCity: '',
  });
  const [paymentInfo, setPaymentInfo] = useState({
    deliveryCharge: '180.00',
    paymentMethod: 'PREPAID',
    paymentStatus: 'PAID',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<any>(null);

  useEffect(() => {
    api.get('/internal/customers').then((res) => setCustomers(res.data)).catch(() => {});
  }, []);

  const selectCustomer = (custId: string, target: 'sender' | 'receiver') => {
    const found = customers.find((c) => String(c.customerId) === custId);
    const setter = target === 'sender' ? setSender : setReceiver;
    if (!found) {
      setter({ ...emptyParty });
      return;
    }
    setter({
      customerId: String(found.customerId),
      fullName: found.fullName,
      phone: found.phone,
      email: found.email || '',
      address: found.address,
      city: found.city,
      district: found.district,
      state: found.state,
      pinCode: found.pinCode,
    });
    if (target === 'receiver') {
      setParcelInfo((p) => ({ ...p, destinationCity: found.city }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        sender: sender.customerId ? { customerId: Number(sender.customerId) } : sender,
        receiver: receiver.customerId ? { customerId: Number(receiver.customerId) } : receiver,
        parcelType: parcelInfo.parcelType,
        description: parcelInfo.description,
        weightKg: Number(parcelInfo.weightKg),
        expectedDeliveryDate: parcelInfo.expectedDeliveryDate || null,
        serviceType: parcelInfo.serviceType,
        originPin: sender.pinCode,
        destinationPin: receiver.pinCode,
        destinationCity: parcelInfo.destinationCity || receiver.city,
        deliveryCharge: Number(paymentInfo.deliveryCharge),
        paymentMethod: paymentInfo.paymentMethod,
        paymentStatus: paymentInfo.paymentStatus,
      };
      const res = await api.post('/internal/parcels', payload);
      setReceipt(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to register parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    setSender({ ...emptyParty });
    setReceiver({ ...emptyParty });
    setParcelInfo({
      parcelType: 'Documents',
      description: '',
      weightKg: '1.00',
      expectedDeliveryDate: '',
      serviceType: 'STANDARD',
      destinationCity: '',
    });
    setPaymentInfo({ deliveryCharge: '180.00', paymentMethod: 'PREPAID', paymentStatus: 'PAID' });
    setError('');
    setReceipt(null);
  };

  if (receipt) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="no-print bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-status-delivered" />
            <div>
              <div className="font-semibold text-status-delivered text-sm">Parcel Registered Successfully</div>
              <div className="text-xs text-charcoal">
                Tracking Number: <span className="font-mono font-bold text-navy">{receipt.trackingNumber}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-beige bg-white text-xs font-semibold"
            >
              <RotateCcw className="w-4 h-4" /> Book Another
            </button>
          </div>
        </div>

        {/* Printable Receipt */}
        <div className="bg-white border-2 border-navy rounded-xl p-8 space-y-6">
          <div className="flex items-center justify-between border-b-2 border-gold pb-4">
            <div className="flex items-center gap-3">
              <img src="/falcon-mascot.jpg" alt="PP" className="w-12 h-12 rounded object-cover border border-gold" />
              <div>
                <h2 className="font-serif text-xl font-bold text-navy">Parsal-Parivahanam</h2>
                <p className="text-xs text-stone-500">Speed · Reliability · Trust — Official Parcel Receipt</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] uppercase text-stone-500">Tracking Number</div>
              <div className="font-mono text-lg font-bold text-navy">{receipt.trackingNumber}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-ivory/60 border border-beige">
                <div className="font-bold text-navy uppercase mb-1">Sender</div>
                <div className="font-semibold">{receipt.sender.fullName}</div>
                <div>{receipt.sender.address}</div>
                <div>{receipt.sender.city}, {receipt.sender.state} - {receipt.sender.pinCode}</div>
                <div>Ph: {receipt.sender.phone}</div>
              </div>
              <div className="p-3 rounded-lg bg-ivory/60 border border-beige">
                <div className="font-bold text-navy uppercase mb-1">Receiver</div>
                <div className="font-semibold">{receipt.receiver.fullName}</div>
                <div>{receipt.receiver.address}</div>
                <div>{receipt.receiver.city}, {receipt.receiver.state} - {receipt.receiver.pinCode}</div>
                <div>Ph: {receipt.receiver.phone}</div>
              </div>
            </div>
            <div className="text-center border border-beige rounded-lg p-3">
              {receipt.qrCodeDataUrl && (
                <img src={receipt.qrCodeDataUrl} alt="Parcel QR Code" className="w-32 h-32 mx-auto" />
              )}
              <div className="font-mono text-[11px] text-stone-500 mt-1">{receipt.trackingNumber}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-beige text-xs">
            <div><span className="text-stone-500">Parcel Type:</span> <strong>{receipt.parcelType}</strong></div>
            <div><span className="text-stone-500">Weight:</span> <strong>{receipt.weightKg} kg</strong></div>
            <div><span className="text-stone-500">Service:</span> <strong>{receipt.serviceType}</strong></div>
            <div><span className="text-stone-500">Charge:</span> <strong>₹{receipt.deliveryCharge} ({receipt.paymentStatus})</strong></div>
            <div className="col-span-2"><span className="text-stone-500">Booked At:</span> {formatDateTime(receipt.bookingDate)}</div>
            <div className="col-span-2"><span className="text-stone-500">Route PINs:</span> {receipt.originPin} → {receipt.destinationPin}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <PackagePlus className="w-6 h-6 text-gold" />
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">New Parcel Booking</h1>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-status-failed font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section 1: Sender Information */}
          <div className="bg-white border border-beige rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-beige pb-2">
              <h2 className="font-serif text-lg font-bold text-navy">1. Sender Information</h2>
              <select
                value={sender.customerId}
                onChange={(e) => selectCustomer(e.target.value, 'sender')}
                className="text-xs border border-beige rounded-lg px-2.5 py-1.5 bg-ivory"
              >
                <option value="">+ New Sender</option>
                {customers.map((c) => (
                  <option key={c.customerId} value={c.customerId}>
                    {c.fullName} ({c.city})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input required placeholder="Full Name *" value={sender.fullName} onChange={(e) => setSender({ ...sender, fullName: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="Phone *" value={sender.phone} onChange={(e) => setSender({ ...sender, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input placeholder="Address *" required value={sender.address} onChange={(e) => setSender({ ...sender, address: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="City *" value={sender.city} onChange={(e) => setSender({ ...sender, city: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="District *" value={sender.district} onChange={(e) => setSender({ ...sender, district: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="State *" value={sender.state} onChange={(e) => setSender({ ...sender, state: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="PIN Code *" value={sender.pinCode} onChange={(e) => setSender({ ...sender, pinCode: e.target.value })} className="px-3 py-2 rounded-lg border border-beige font-mono" />
            </div>
          </div>

          {/* Section 2: Receiver Information */}
          <div className="bg-white border border-beige rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-beige pb-2">
              <h2 className="font-serif text-lg font-bold text-navy">2. Receiver Information</h2>
              <select
                value={receiver.customerId}
                onChange={(e) => selectCustomer(e.target.value, 'receiver')}
                className="text-xs border border-beige rounded-lg px-2.5 py-1.5 bg-ivory"
              >
                <option value="">+ New Receiver</option>
                {customers.map((c) => (
                  <option key={c.customerId} value={c.customerId}>
                    {c.fullName} ({c.city})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input required placeholder="Full Name *" value={receiver.fullName} onChange={(e) => setReceiver({ ...receiver, fullName: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="Phone *" value={receiver.phone} onChange={(e) => setReceiver({ ...receiver, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="Address *" value={receiver.address} onChange={(e) => setReceiver({ ...receiver, address: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="City *" value={receiver.city} onChange={(e) => { setReceiver({ ...receiver, city: e.target.value }); setParcelInfo((p) => ({ ...p, destinationCity: e.target.value })); }} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="District *" value={receiver.district} onChange={(e) => setReceiver({ ...receiver, district: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="State *" value={receiver.state} onChange={(e) => setReceiver({ ...receiver, state: e.target.value })} className="px-3 py-2 rounded-lg border border-beige" />
              <input required placeholder="PIN Code *" value={receiver.pinCode} onChange={(e) => setReceiver({ ...receiver, pinCode: e.target.value })} className="px-3 py-2 rounded-lg border border-beige font-mono" />
            </div>
          </div>
        </div>

        {/* Section 3 & 4: Parcel & Payment Info */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-beige rounded-xl p-5 shadow-sm space-y-3">
            <h2 className="font-serif text-lg font-bold text-navy border-b border-beige pb-2">3. Parcel Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Parcel Type *</label>
                <select value={parcelInfo.parcelType} onChange={(e) => setParcelInfo({ ...parcelInfo, parcelType: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                  <option>Documents</option>
                  <option>Electronics</option>
                  <option>Apparel</option>
                  <option>Books</option>
                  <option>Medical Supplies</option>
                  <option>Fragile / Gift</option>
                  <option>General Merchandise</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Weight (kg) *</label>
                <input type="number" step="0.01" min="0.01" required value={parcelInfo.weightKg} onChange={(e) => setParcelInfo({ ...parcelInfo, weightKg: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Service Type *</label>
                <select value={parcelInfo.serviceType} onChange={(e) => setParcelInfo({ ...parcelInfo, serviceType: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                  <option value="STANDARD">Standard</option>
                  <option value="EXPRESS">Express</option>
                  <option value="SAME_DAY">Same Day</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Expected Delivery Date</label>
                <input type="date" value={parcelInfo.expectedDeliveryDate} onChange={(e) => setParcelInfo({ ...parcelInfo, expectedDeliveryDate: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1">Description</label>
                <input placeholder="Brief contents description" value={parcelInfo.description} onChange={(e) => setParcelInfo({ ...parcelInfo, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-beige rounded-xl p-5 shadow-sm space-y-3">
            <h2 className="font-serif text-lg font-bold text-navy border-b border-beige pb-2">4. Payment Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Delivery Charge (₹) *</label>
                <input type="number" step="0.01" min="0" required value={paymentInfo.deliveryCharge} onChange={(e) => setPaymentInfo({ ...paymentInfo, deliveryCharge: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Payment Method</label>
                <select value={paymentInfo.paymentMethod} onChange={(e) => setPaymentInfo({ ...paymentInfo, paymentMethod: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                  <option value="PREPAID">Prepaid</option>
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                  <option value="COD">Cash on Delivery (COD)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Payment Status</label>
                <select value={paymentInfo.paymentStatus} onChange={(e) => setPaymentInfo({ ...paymentInfo, paymentStatus: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-beige bg-white">
                  <option value="PAID">Paid</option>
                  <option value="PENDING">Pending</option>
                  <option value="COD_COLLECTED">COD Collected</option>
                </select>
              </div>
            </div>

            <div className="pt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-navy text-white text-sm font-semibold hover:bg-navy-light disabled:opacity-60"
              >
                {submitting ? 'Registering...' : 'Register Parcel'}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-5 py-2.5 rounded-lg border border-beige text-sm font-medium hover:bg-ivory"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
