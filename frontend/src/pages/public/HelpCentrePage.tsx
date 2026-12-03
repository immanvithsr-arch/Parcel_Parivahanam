import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQS = [
  {
    q: 'How do I track a parcel?',
    a: 'Enter your unique tracking number (e.g. CPT-2026-A7K921) in the Track Shipment search bar on the Home or Track page and click Track. You can also track up to 50 parcels at once on the Bulk Tracking page.',
  },
  {
    q: 'Where can I find my tracking number?',
    a: 'Your tracking number is printed at the top of your Parsal-Parivahanam booking receipt and encoded inside the receipt QR code.',
  },
  {
    q: 'What does "In Transit" mean?',
    a: 'In Transit means your parcel has been picked up and is currently moving between our origin sorting facility and the destination city hub.',
  },
  {
    q: 'What happens after "Out for Delivery"?',
    a: 'Once a parcel is Out for Delivery, an assigned delivery agent has taken the shipment for final doorstep delivery.',
  },
  {
    q: 'What should I do if delivery fails?',
    a: 'If a delivery attempt is unsuccessful (e.g. customer unavailable or address issue), the attempt reason and next scheduled attempt date appear in the tracking details. You may also raise a support ticket on the Contact Us page.',
  },
  {
    q: 'What if tracking has not updated for a while?',
    a: 'Linehaul transit between distant hubs can take 24–48 hours between scans. If there is no update beyond the expected delivery date, submit a Delayed Delivery ticket with your tracking ID.',
  },
  {
    q: 'How do I report a damaged or missing parcel?',
    a: 'Visit the Contact & Complaints page, select Damaged Parcel or Missing Parcel, enter your tracking number and details, and save the generated ticket number.',
  },
  {
    q: 'How do I submit a complaint?',
    a: 'Use the Complaint Submission form on the Contact Us page. You will receive a unique ticket number (TKT-YYYY-XXXX) that you can use to check resolution status.',
  },
  {
    q: 'How does delivery confirmation (Proof of Delivery) work?',
    a: 'Upon handover, the delivery agent records the recipient name, relationship, delivery timestamp, and proof type (recipient confirmation, signature, photo, or OTP confirmation record).',
  },
];

export const HelpCentrePage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">Help Centre &amp; FAQs</h1>
        </div>
        <p className="text-sm text-stone-600 mt-1">
          Clear answers on shipment tracking, delivery attempts, proof of delivery, and support tickets.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-ivory/50"
              >
                <span className="font-semibold text-sm sm:text-base text-navy">{item.q}</span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-gold shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-sm text-stone-600 leading-relaxed border-t border-beige pt-3">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-gold-soft border border-gold/40 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-navy font-medium">Still need assistance with a parcel?</div>
        <Link to="/contact" className="px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold">
          Contact Support &amp; Raise Complaint
        </Link>
      </div>
    </div>
  );
};
