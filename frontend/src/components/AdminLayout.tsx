import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, PackagePlus, Package, Search, Layers, RefreshCw,
  Users, Truck, ClipboardCheck, ShieldCheck, MapPin, MessageSquareWarning,
  BarChart3, Settings, LogOut, Menu, X, ExternalLink
} from 'lucide-react';
import { useAuth, UserRole } from '../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
  end?: boolean;
}

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickTrack, setQuickTrack] = useState('');

  if (!user) return null;

  const navItems: NavItem[] = [
    { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'], end: true },
    { to: '/admin/book', label: 'New Parcel Booking', icon: <PackagePlus className="w-4 h-4" />, roles: ['ADMIN', 'STAFF'] },
    { to: '/admin/parcels', label: 'Manage Parcels', icon: <Package className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'] },
    { to: '/admin/track', label: 'Track Shipment', icon: <Search className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'] },
    { to: '/admin/bulk-track', label: 'Bulk Tracking', icon: <Layers className="w-4 h-4" />, roles: ['ADMIN', 'STAFF'] },
    { to: '/admin/status-updates', label: 'Status Updates', icon: <RefreshCw className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'] },
    { to: '/admin/customers', label: 'Customers', icon: <Users className="w-4 h-4" />, roles: ['ADMIN', 'STAFF'] },
    { to: '/admin/agents', label: 'Delivery Agents', icon: <Truck className="w-4 h-4" />, roles: ['ADMIN', 'STAFF'] },
    { to: '/admin/attempts', label: 'Delivery Attempts', icon: <ClipboardCheck className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'] },
    { to: '/admin/pod', label: 'Proof of Delivery', icon: <ShieldCheck className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'] },
    { to: '/admin/pincodes', label: 'PIN Code Lookup', icon: <MapPin className="w-4 h-4" />, roles: ['ADMIN', 'STAFF', 'AGENT'] },
    { to: '/admin/complaints', label: 'Complaints', icon: <MessageSquareWarning className="w-4 h-4" />, roles: ['ADMIN', 'STAFF'] },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" />, roles: ['ADMIN', 'STAFF'] },
    { to: '/admin/settings', label: 'Users & Settings', icon: <Settings className="w-4 h-4" />, roles: ['ADMIN'] },
  ];

  const allowedItems = navItems.filter((item) => item.roles.includes(user.role));

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTrack.trim()) {
      navigate(`/admin/track?id=${encodeURIComponent(quickTrack.trim().toUpperCase())}`);
      setQuickTrack('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-ivory text-charcoal">
      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:static inset-y-0 left-0 z-40 w-[248px] bg-navy text-white flex flex-col border-r border-navy-dark transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-[70px] px-4 flex items-center justify-between border-b border-navy-light">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img
              src="/falcon-mascot.jpg"
              alt="PP"
              className="w-9 h-9 rounded-md bg-white p-0.5 object-cover border border-gold"
            />
            <div>
              <div className="font-serif text-sm font-bold leading-tight">Parsal-Parivahanam</div>
              <div className="text-[10px] uppercase tracking-widest text-gold-light">Operations</div>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-stone-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {allowedItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-gold text-navy-dark font-semibold shadow-sm'
                    : 'text-stone-200 hover:bg-navy-light hover:text-white'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-navy-light space-y-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg border border-navy-light text-xs text-stone-200 hover:bg-navy-light"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg bg-navy-dark text-xs text-stone-200 hover:text-white hover:bg-red-900/50"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-[70px] bg-white border-b border-beige px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-beige text-navy"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleQuickSearch} className="hidden sm:flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickTrack}
                  onChange={(e) => setQuickTrack(e.target.value)}
                  placeholder="Quick track (e.g. CPT-2026-...)"
                  className="pl-9 pr-3 py-1.5 w-64 text-sm rounded-lg border border-beige bg-ivory/60 focus:outline-none focus:border-navy font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-navy text-white text-xs font-semibold hover:bg-navy-light"
              >
                Track
              </button>
            </form>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-semibold text-navy">{user.fullName}</div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                {user.role}
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-navy text-gold-light flex items-center justify-center font-serif font-bold text-sm border border-gold">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
