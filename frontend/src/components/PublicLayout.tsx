import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, PackageSearch, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/track', label: 'Track Shipment' },
    { to: '/bulk-tracking', label: 'Bulk Tracking' },
    { to: '/services', label: 'Our Services' },
    { to: '/pincode-search', label: 'PIN Code Search' },
    { to: '/help', label: 'Help Centre' },
    { to: '/contact', label: 'Contact Us' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      {/* Top Heritage Bar */}
      <header className="bg-navy text-white border-b-2 border-gold sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[72px] py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/falcon-mascot.jpg"
              alt="Parsal-Parivahanam Falcon"
              width={44}
              height={44}
              className="w-11 h-11 rounded-lg object-cover bg-white p-0.5 border border-gold/70"
            />
            <div>
              <div className="font-serif text-lg sm:text-xl font-bold tracking-wide text-white leading-tight">
                Parsal-Parivahanam
              </div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-gold-light font-semibold">
                Speed · Reliability · Trust
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-navy-light text-gold-light border-b-2 border-gold'
                      : 'text-stone-200 hover:text-white hover:bg-navy-light/60'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/track"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gold text-navy-dark font-semibold text-sm hover:bg-gold-light transition-colors"
            >
              <PackageSearch className="w-4 h-4" />
              Track Shipment
            </Link>
            <Link
              to={user ? '/admin' : '/login'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gold/60 text-white text-sm font-medium hover:bg-navy-light transition-colors"
            >
              {user ? <ShieldCheck className="w-4 h-4 text-gold-light" /> : <LogIn className="w-4 h-4" />}
              {user ? 'Operations Portal' : 'Staff Login'}
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-md text-stone-200 hover:bg-navy-light"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden bg-navy-dark border-t border-navy-light px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive ? 'bg-navy text-gold-light' : 'text-stone-200 hover:bg-navy'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-navy-light flex flex-col gap-2">
              <Link
                to={user ? '/admin' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-md bg-gold text-navy-dark font-semibold text-sm text-center"
              >
                {user ? 'Go to Operations Portal' : 'Staff Login'}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy-dark text-stone-300 border-t-2 border-gold mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src="/falcon-mascot.jpg"
                alt="PP Mascot"
                className="w-9 h-9 rounded bg-white p-0.5 object-cover"
              />
              <span className="font-serif text-lg font-bold text-white">Parsal-Parivahanam</span>
            </div>
            <p className="text-xs leading-relaxed text-stone-300">
              Dedicated courier, parcel booking, shipment tracking, and logistics operations platform built on Speed, Reliability, and Trust.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gold-light uppercase tracking-wider mb-3">Tracking</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/track" className="hover:text-white">Individual Parcel Tracking</Link></li>
              <li><Link to="/bulk-tracking" className="hover:text-white">Bulk Tracking (Up to 50)</Link></li>
              <li><Link to="/pincode-search" className="hover:text-white">PIN Code Directory</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gold-light uppercase tracking-wider mb-3">Support</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services" className="hover:text-white">Our Services</Link></li>
              <li><Link to="/help" className="hover:text-white">Help Centre &amp; FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact &amp; Complaints</Link></li>
              <li><Link to="/login" className="hover:text-white">Staff Operations Login</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gold-light uppercase tracking-wider mb-3">Contact</h3>
            <p className="text-xs text-stone-300 leading-relaxed">
              14 Heritage Logistics Enclave, Devanahalli, Bengaluru - 562110
            </p>
            <p className="text-xs text-stone-300 mt-2">Helpline: +91-80-4120-7890</p>
            <p className="text-xs text-stone-300">Email: support@parsalparivahanam.in</p>
          </div>
        </div>
        <div className="border-t border-navy py-4 text-center text-xs text-stone-300">
          © {new Date().getFullYear()} Parsal-Parivahanam (PP). All rights reserved. · Privacy Policy · Terms &amp; Conditions
        </div>
      </footer>
    </div>
  );
};
