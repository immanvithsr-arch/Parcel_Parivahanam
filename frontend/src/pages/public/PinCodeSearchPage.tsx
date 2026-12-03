import React, { useEffect, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { api } from '../../lib/api';

export const PinCodeSearchPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const search = async (q: string) => {
    setLoading(true);
    try {
      const res = await api.get('/public/pincodes', { params: { q } });
      setResults(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search('');
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    search(query);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-white border border-beige rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <MapPin className="w-6 h-6 text-gold" />
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy">PIN Code &amp; Serviceable Area Search</h1>
        </div>
        <p className="text-sm text-stone-600 mt-1">
          Search by 6-digit PIN code, area name, city, district, or post office name.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g. 560001, Bandra, Bengaluru, Velachery..."
              className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-beige bg-ivory/40 focus:outline-none focus:border-navy text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-lg bg-navy text-white font-semibold text-sm hover:bg-navy-light"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      <div className="bg-white border border-beige rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">PIN Code</th>
                <th className="px-4 py-3">Post Office</th>
                <th className="px-4 py-3">Area</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">District</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Serviceable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                    No matching PIN code records found.
                  </td>
                </tr>
              ) : (
                results.map((r) => (
                  <tr key={r.pinId} className="hover:bg-ivory/60">
                    <td className="px-4 py-3 font-mono font-bold text-navy">{r.pinCode}</td>
                    <td className="px-4 py-3 font-medium">{r.postOfficeName}</td>
                    <td className="px-4 py-3 text-stone-600">{r.areaName}</td>
                    <td className="px-4 py-3">{r.city}</td>
                    <td className="px-4 py-3 text-stone-600">{r.district}</td>
                    <td className="px-4 py-3">{r.state}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          r.isServiceable
                            ? 'bg-emerald-50 text-status-delivered'
                            : 'bg-red-50 text-status-failed'
                        }`}
                      >
                        {r.isServiceable ? 'Serviceable' : 'Restricted'}
                      </span>
                    </td>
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
