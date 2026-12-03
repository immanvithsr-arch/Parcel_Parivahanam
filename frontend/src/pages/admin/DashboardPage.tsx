import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, CalendarCheck, Truck, Navigation, CheckCircle2, AlertTriangle,
  PackagePlus, Search, Layers, RefreshCw
} from 'lucide-react';
import { api, formatDateTime } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/internal/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !data) {
    return <div className="p-8 text-center text-sm text-stone-500">Loading operations dashboard...</div>;
  }

  const kpis = data.kpis;
  const kpiCards = [
    { label: 'Total Parcels', value: kpis.totalParcels, icon: <Package className="w-5 h-5 text-navy" />, accent: 'border-l-navy' },
    { label: 'Booked Today', value: kpis.bookedToday, icon: <CalendarCheck className="w-5 h-5 text-gold" />, accent: 'border-l-gold' },
    { label: 'In Transit', value: kpis.inTransit, icon: <Truck className="w-5 h-5 text-status-transit" />, accent: 'border-l-status-transit' },
    { label: 'Out for Delivery', value: kpis.outForDelivery, icon: <Navigation className="w-5 h-5 text-navy" />, accent: 'border-l-navy' },
    { label: 'Delivered', value: kpis.delivered, icon: <CheckCircle2 className="w-5 h-5 text-status-delivered" />, accent: 'border-l-status-delivered' },
    { label: 'Failed / Returned', value: kpis.failedOrReturned, icon: <AlertTriangle className="w-5 h-5 text-status-failed" />, accent: 'border-l-status-failed' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">Operations Dashboard</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Live database metrics for Parsal-Parivahanam courier operations
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user?.role !== 'AGENT' && (
            <Link
              to="/admin/book"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navy-light"
            >
              <PackagePlus className="w-4 h-4" /> New Booking
            </Link>
          )}
          <Link
            to="/admin/track"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-beige bg-white text-xs font-semibold text-navy hover:bg-ivory"
          >
            <Search className="w-4 h-4" /> Track ID
          </Link>
          {user?.role !== 'AGENT' && (
            <Link
              to="/admin/bulk-track"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-beige bg-white text-xs font-semibold text-navy hover:bg-ivory"
            >
              <Layers className="w-4 h-4" /> Bulk Track
            </Link>
          )}
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-beige bg-white text-xs font-medium hover:bg-ivory"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((c) => (
          <div key={c.label} className={`bg-white border border-beige border-l-4 ${c.accent} rounded-xl p-4 shadow-sm`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500">{c.label}</span>
              {c.icon}
            </div>
            <div className="text-2xl font-bold text-navy mt-2">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Parcel Registrations */}
        <div className="xl:col-span-7 bg-white border border-beige rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-navy">Recent Parcel Registrations</h2>
            <Link to="/admin/parcels" className="text-xs font-semibold text-navy hover:underline">
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory text-stone-600 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Tracking ID</th>
                  <th className="px-3 py-2.5">Receiver</th>
                  <th className="px-3 py-2.5">Destination</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Booked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {data.recentParcels.map((p: any) => (
                  <tr key={p.parcelId} className="hover:bg-ivory/50">
                    <td className="px-3 py-2.5 font-mono font-semibold text-navy">
                      <Link to={`/admin/track?id=${p.trackingNumber}`} className="hover:underline">
                        {p.trackingNumber}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5">{p.receiver?.fullName}</td>
                    <td className="px-3 py-2.5">{p.destinationCity}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={p.currentStatus} /></td>
                    <td className="px-3 py-2.5 text-stone-500">{formatDateTime(p.bookingDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Tracking Activities */}
        <div className="xl:col-span-5 bg-white border border-beige rounded-xl p-5 shadow-sm">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">Latest Tracking Activities</h2>
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {data.latestActivities.map((act: any) => (
              <div key={act.historyId} className="p-3 rounded-lg bg-ivory/60 border border-beige text-xs">
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/admin/track?id=${act.trackingNumber}`} className="font-mono font-bold text-navy hover:underline">
                    {act.trackingNumber}
                  </Link>
                  <StatusBadge status={act.statusCode} />
                </div>
                <div className="text-charcoal font-medium mt-1">{act.location}</div>
                <div className="text-stone-500 mt-0.5">{act.remarks}</div>
                <div className="text-[11px] text-stone-400 mt-1">
                  {formatDateTime(act.eventAt)} · {act.updatedBy}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Agent Activity Summary */}
        <div className="bg-white border border-beige rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-navy">Delivery Agent Summary</h2>
            <Link to="/admin/agents" className="text-xs font-semibold text-navy hover:underline">Manage Agents →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory text-stone-600 uppercase">
                <tr>
                  <th className="px-3 py-2">Agent</th>
                  <th className="px-3 py-2">Area</th>
                  <th className="px-3 py-2">Active</th>
                  <th className="px-3 py-2">Delivered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {data.agentSummary.map((a: any) => (
                  <tr key={a.agentId}>
                    <td className="px-3 py-2 font-semibold text-navy">{a.fullName}</td>
                    <td className="px-3 py-2 text-stone-600">{a.assignedArea}</td>
                    <td className="px-3 py-2 font-semibold">{a.activeParcels}</td>
                    <td className="px-3 py-2 font-semibold text-status-delivered">{a.deliveredParcels}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Open Complaints */}
        <div className="bg-white border border-beige rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-navy">
              Open Complaints ({kpis.openComplaints})
            </h2>
            <Link to="/admin/complaints" className="text-xs font-semibold text-navy hover:underline">View All →</Link>
          </div>
          {data.openComplaints.length === 0 ? (
            <p className="text-xs text-stone-500 py-4">No open complaints at this time.</p>
          ) : (
            <div className="space-y-2.5">
              {data.openComplaints.map((c: any) => (
                <div key={c.complaintId} className="p-3 rounded-lg bg-ivory/60 border border-beige text-xs flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono font-bold text-navy">{c.ticketNumber}</div>
                    <div className="text-stone-600 mt-0.5">
                      {c.category.replace(/_/g, ' ')} · {c.reporterName}
                      {c.trackingNumber && ` · ${c.trackingNumber}`}
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
