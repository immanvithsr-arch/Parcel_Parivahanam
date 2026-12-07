import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search, PackageCheck, Layers, Truck, Headphones, ShieldCheck,
  Clock, CheckCircle2, ArrowRight, MapPin
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackingId.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a tracking number.');
      return;
    }
    setError('');
    navigate(`/track/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-navy text-white border-b-4 border-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-dark border border-gold/60 text-gold-light text-xs font-semibold uppercase tracking-widest">
              Speed · Reliability · Trust
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Disciplined Courier &amp; Parcel Logistics Across Every Mile.
            </h1>
            <p className="text-stone-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Parsal-Parivahanam delivers organized parcel booking, transparent checkpoint tracking, and verified proof of delivery for individuals and businesses.
            </p>

            {/* Prominent Tracking Search Panel */}
            <div className="bg-white text-charcoal rounded-xl p-4 sm:p-5 shadow-lg border border-gold/40 max-w-2xl">
              <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={trackingId}
                    onChange={(e) => setTrackingId(e.target.value)}
                    placeholder="Enter Tracking ID (e.g. CPT-2026-A7K921)"
                    className="w-full pl-11 pr-4 py-3 rounded-lg border border-beige bg-ivory/50 focus:outline-none focus:border-navy font-mono text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-navy text-white font-semibold text-sm hover:bg-navy-light transition-colors shrink-0"
                >
                  Track Parcel
                </button>
              </form>
              {error && <p className="text-xs text-status-failed mt-2 font-medium">{error}</p>}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                <div className="flex items-center gap-2 flex-wrap">
                  <span>Sample IDs:</span>
                  {['CPT-2026-A7K921', 'CPT-2026-B4M812', 'CPT-2026-C9P305'].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => navigate(`/track/${sample}`)}
                      className="font-mono text-navy hover:underline font-semibold"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
                <Link to="/bulk-tracking" className="text-navy font-semibold hover:underline inline-flex items-center gap-1">
                  Bulk Tracking <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-gold/60 max-w-sm w-full text-center">
              <img
                src="/falcon-mascot.jpg"
                alt="Parsal-Parivahanam Falcon Mascot"
                width={224}
                height={224}
                fetchPriority="high"
                className="w-56 h-56 mx-auto object-contain rounded-xl"
              />
              <div className="mt-4 pt-4 border-t border-beige">
                <div className="font-serif text-lg font-bold text-navy">Parsal-Parivahanam (PP)</div>
                <p className="text-xs text-stone-600 mt-1">
                  Unified parcel booking, hub-to-hub movement history, and verified delivery confirmation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">How It Works</h2>
          <p className="text-sm text-stone-600 mt-2">
            A clear four-step shipment workflow from booking counter to verified doorstep delivery.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { step: '01', title: 'Book Parcel', desc: 'Register sender, receiver, weight, and service details at a courier counter.' },
            { step: '02', title: 'Get Tracking ID', desc: 'Receive a unique CPT tracking number and QR-enabled parcel receipt.' },
            { step: '03', title: 'Track Shipment', desc: 'Monitor every hub scan, transit checkpoint, and delivery attempt.' },
            { step: '04', title: 'Receive Delivery', desc: 'Delivery agent completes handover with recorded Proof of Delivery.' },
          ].map((item) => (
            <div key={item.step} className="bg-white border border-beige rounded-xl p-5 shadow-sm">
              <div className="text-xs font-mono font-bold text-navy bg-gold-soft border border-gold/50 inline-block px-2.5 py-1 rounded">
                STEP {item.step}
              </div>
              <h3 className="font-serif text-lg font-bold text-navy mt-3">{item.title}</h3>
              <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Service Cards */}
      <section className="bg-white border-y border-beige py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">Core Services</h2>
              <p className="text-sm text-stone-600 mt-1">
                Comprehensive logistics capabilities designed for reliable operations.
              </p>
            </div>
            <Link to="/services" className="text-sm font-semibold text-navy hover:underline inline-flex items-center gap-1">
              Explore all services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <PackageCheck className="w-6 h-6 text-gold" />, title: 'Parcel Booking', desc: 'Structured booking with automatic tracking IDs, QR labels, and printable receipts.' },
              { icon: <Search className="w-6 h-6 text-gold" />, title: 'Shipment Tracking', desc: 'Real-time status visibility with complete checkpoint history and attempt logs.' },
              { icon: <Layers className="w-6 h-6 text-gold" />, title: 'Bulk Tracking', desc: 'Track up to 50 shipments simultaneously with status-wise summaries.' },
              { icon: <Truck className="w-6 h-6 text-gold" />, title: 'Delivery Management', desc: 'Dedicated agent assignment, attempt logging, and Proof of Delivery capture.' },
              { icon: <MapPin className="w-6 h-6 text-gold" />, title: 'PIN Code Assistance', desc: 'Searchable postal directory for serviceable cities, areas, and post offices.' },
              { icon: <Headphones className="w-6 h-6 text-gold" />, title: 'Customer Support', desc: 'Ticket-based complaint registration and transparent resolution tracking.' },
            ].map((s) => (
              <div key={s.title} className="bg-ivory/60 border border-beige rounded-xl p-6">
                <div className="w-11 h-11 rounded-lg bg-navy flex items-center justify-center mb-4">
                  {s.icon}
                </div>
                <h3 className="font-serif text-lg font-bold text-navy">{s.title}</h3>
                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-navy text-white rounded-2xl p-8 sm:p-10 border border-gold/40">
          <div className="max-w-2xl mb-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">Why Choose Parsal-Parivahanam</h2>
            <p className="text-sm text-stone-300 mt-2">
              Built around operational discipline, privacy-aware public tracking, and accountable delivery workflows.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { icon: <Search className="w-5 h-5 text-gold-light" />, title: 'Shipment Visibility', desc: 'Every scan recorded sequentially.' },
              { icon: <PackageCheck className="w-5 h-5 text-gold-light" />, title: 'Organized Parcels', desc: 'Unique IDs and QR receipts.' },
              { icon: <Clock className="w-5 h-5 text-gold-light" />, title: 'Tracking Updates', desc: 'Clear status & attempt logs.' },
              { icon: <CheckCircle2 className="w-5 h-5 text-gold-light" />, title: 'Delivery Confirmation', desc: 'Verified Proof of Delivery.' },
              { icon: <ShieldCheck className="w-5 h-5 text-gold-light" />, title: 'Customer Assistance', desc: 'Ticketed support workflow.' },
            ].map((w) => (
              <div key={w.title} className="bg-navy-light/50 border border-navy-light rounded-xl p-4">
                {w.icon}
                <h3 className="font-semibold text-sm mt-2.5">{w.title}</h3>
                <p className="text-xs text-stone-300 mt-1">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
