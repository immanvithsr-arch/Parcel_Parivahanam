import React from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, Truck, ShieldCheck, Layers, MapPin, Headphones } from 'lucide-react';

export const ServicesPage: React.FC = () => {
  const services = [
    {
      icon: <PackageCheck className="w-6 h-6 text-gold" />,
      title: 'Standard, Express & Same-Day Parcel Booking',
      desc: 'Counter-managed parcel registration with automatic unique tracking IDs, QR code generation, and printable receipts.',
    },
    {
      icon: <Truck className="w-6 h-6 text-gold" />,
      title: 'Hub-to-Hub & Last-Mile Delivery',
      desc: 'Disciplined movement tracking across pickup, transit sorting hubs, destination hub arrival, and final agent dispatch.',
    },
    {
      icon: <Layers className="w-6 h-6 text-gold" />,
      title: 'Bulk Shipment Tracking',
      desc: 'Track up to 50 internal tracking numbers in one consolidated request with status-wise grouping.',
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-gold" />,
      title: 'Verified Proof of Delivery (POD)',
      desc: 'Recorded recipient confirmation, signature, photo, or OTP confirmation record linked directly to the parcel lifecycle.',
    },
    {
      icon: <MapPin className="w-6 h-6 text-gold" />,
      title: 'PIN Code & Area Assistance',
      desc: 'Searchable postal reference directory for cities, post offices, districts, and serviceable PIN codes.',
    },
    {
      icon: <Headphones className="w-6 h-6 text-gold" />,
      title: 'Dedicated Complaint Resolution',
      desc: 'Structured ticket workflow for delayed, damaged, or missing shipments with assigned staff accountability.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl">
        <h1 className="font-serif text-3xl font-bold text-navy">Our Courier &amp; Logistics Services</h1>
        <p className="text-sm text-stone-600 mt-2 leading-relaxed">
          Parsal-Parivahanam combines structured counter operations, transparent checkpoint tracking, and accountable last-mile delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s) => (
          <div key={s.title} className="bg-white border border-beige rounded-xl p-6 shadow-sm">
            <div className="w-11 h-11 rounded-lg bg-navy flex items-center justify-center mb-4">
              {s.icon}
            </div>
            <h2 className="font-serif text-lg font-bold text-navy">{s.title}</h2>
            <p className="text-sm text-stone-600 mt-2 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-navy text-white rounded-xl p-8 flex flex-wrap items-center justify-between gap-4 border border-gold/40">
        <div>
          <h3 className="font-serif text-xl font-bold">Have a tracking number ready?</h3>
          <p className="text-xs text-stone-300 mt-1">Check real-time status or look up serviceable PIN codes.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/track" className="px-4 py-2 rounded-lg bg-gold text-navy-dark font-semibold text-sm">
            Track Shipment
          </Link>
          <Link to="/pincode-search" className="px-4 py-2 rounded-lg border border-gold/60 text-white text-sm font-medium">
            PIN Code Search
          </Link>
        </div>
      </div>
    </div>
  );
};
