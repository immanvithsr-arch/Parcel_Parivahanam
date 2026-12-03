import React, { useEffect, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api, downloadCsv } from '../../lib/api';

const REPORT_TYPES = [
  { value: 'BOOKING', label: '1. Parcel Booking Report' },
  { value: 'DELIVERY', label: '2. Delivery Report' },
  { value: 'PENDING', label: '3. Pending Parcel Report' },
  { value: 'FAILED_DELIVERY', label: '4. Failed Delivery Report' },
  { value: 'AGENT_PERFORMANCE', label: '5. Delivery Agent Performance' },
  { value: 'COMPLAINT', label: '6. Complaint Report' },
  { value: 'DAILY', label: '7. Daily Parcel Report' },
  { value: 'MONTHLY', label: '8. Monthly Parcel Report' },
];

export const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState('BOOKING');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [destination, setDestination] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params: any = { reportType };
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;
      if (destination) params.destination = destination;
      const res = await api.get('/internal/reports', { params });
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [reportType]);

  const chartData = data?.statusDistribution
    ? Object.entries(data.statusDistribution).map(([name, count]) => ({ name: name.replace(/_/g, ' '), count }))
    : [];

  const rows: Record<string, unknown>[] = data?.rows || [];
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl font-bold text-navy">Reports &amp; Analytics</h1>
        </div>
        {rows.length > 0 && (
          <button
            onClick={() => downloadCsv(`parsal-parivahanam-${reportType.toLowerCase()}.csv`, rows)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold text-navy-dark text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-beige rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="px-3 py-2 rounded-lg border border-beige bg-white font-semibold">
          {REPORT_TYPES.map((rt) => (
            <option key={rt.value} value={rt.value}>{rt.label}</option>
          ))}
        </select>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-3 py-2 rounded-lg border border-beige" />
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-3 py-2 rounded-lg border border-beige" />
        <input placeholder="Destination City / PIN" value={destination} onChange={(e) => setDestination(e.target.value)} className="px-3 py-2 rounded-lg border border-beige" />
        <button onClick={load} disabled={loading} className="px-4 py-2 rounded-lg bg-navy text-white font-semibold">
          {loading ? 'Generating...' : 'Apply Filters'}
        </button>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white border border-beige rounded-xl p-5 shadow-sm">
          <h2 className="font-serif text-lg font-bold text-navy mb-4">Shipment Status Distribution</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D6" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#18385B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-beige text-xs font-semibold text-navy">
          Total Records: {data?.totalCount ?? 0}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-navy text-white uppercase">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-4 py-3">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(columns.length, 1)} className="px-4 py-8 text-center text-stone-500">
                    No records found for the selected criteria.
                  </td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={i} className="hover:bg-ivory/60">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-3">{r[col] != null ? String(r[col]) : '—'}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
