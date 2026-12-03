import React from 'react';

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  BOOKED: { bg: 'bg-amber-50 border-amber-200', text: 'text-[#A96B12]', label: 'Booked' },
  PICKED_UP: { bg: 'bg-blue-50 border-blue-200', text: 'text-[#245B9A]', label: 'Picked Up' },
  IN_TRANSIT: { bg: 'bg-blue-50 border-blue-200', text: 'text-[#245B9A]', label: 'In Transit' },
  AT_DESTINATION_HUB: { bg: 'bg-indigo-50 border-indigo-200', text: 'text-[#245B9A]', label: 'At Destination Hub' },
  OUT_FOR_DELIVERY: { bg: 'bg-sky-50 border-sky-200', text: 'text-[#18385B]', label: 'Out for Delivery' },
  DELIVERED: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-[#2E7D52]', label: 'Delivered' },
  DELIVERY_FAILED: { bg: 'bg-red-50 border-red-200', text: 'text-[#B42318]', label: 'Delivery Failed' },
  RETURN_TO_ORIGIN: { bg: 'bg-orange-50 border-orange-200', text: 'text-[#B42318]', label: 'Return to Origin' },
  CANCELLED: { bg: 'bg-stone-100 border-stone-300', text: 'text-stone-600', label: 'Cancelled' },
  LOST: { bg: 'bg-red-100 border-red-300', text: 'text-[#B42318]', label: 'Lost' },
  OPEN: { bg: 'bg-amber-50 border-amber-200', text: 'text-[#A96B12]', label: 'Open' },
  IN_PROGRESS: { bg: 'bg-blue-50 border-blue-200', text: 'text-[#245B9A]', label: 'In Progress' },
  RESOLVED: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-[#2E7D52]', label: 'Resolved' },
  CLOSED: { bg: 'bg-stone-100 border-stone-300', text: 'text-stone-600', label: 'Closed' },
  REJECTED: { bg: 'bg-red-50 border-red-200', text: 'text-[#B42318]', label: 'Rejected' },
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const style = STATUS_STYLES[status] || {
    bg: 'bg-stone-100 border-stone-200',
    text: 'text-charcoal',
    label: status.replace(/_/g, ' '),
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style.bg} ${style.text}`}
    >
      {style.label}
    </span>
  );
};
