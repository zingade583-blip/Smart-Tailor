import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin/dashboard', icon: '◼', label: 'Dashboard' },
  { to: '/admin/orders', icon: '📋', label: 'Orders' },
  { to: '/admin/customers', icon: '👥', label: 'Customers' },
  { to: '/admin/products', icon: '🧵', label: 'Products' },
  { to: '/admin/designs', icon: '🎨', label: 'Designs' },
  { to: '/admin/workers', icon: '👷', label: 'Workers' },
  { to: '/admin/analytics', icon: '📊', label: 'Analytics' },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-primary-900 flex flex-col shadow-xl flex-shrink-0`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
          <div className="w-9 h-9 bg-gold-500 rounded-xl flex items-center justify-center text-lg flex-shrink-0">✂</div>
          {sidebarOpen && <span className="font-display font-bold text-white text-xl tracking-wide">Smart Tailor</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive ? 'bg-white/15 text-white shadow-sm' : 'text-white/60 hover:text-white hover:bg-white/10'}`
              }
            >
              <span className="text-base flex-shrink-0">{icon}</span>
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-white/10">
          <div className={`flex items-center gap-3 px-4 py-3 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-8 h-8 bg-gold-500 rounded-full flex items-center justify-center text-primary-900 font-bold text-sm flex-shrink-0">
              {admin?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <p className="text-white text-sm font-medium truncate">{admin?.username}</p>
                <p className="text-white/50 text-xs truncate">{admin?.email}</p>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className={`flex items-center gap-2 text-white/60 hover:text-white text-sm px-4 py-2 w-full rounded-xl hover:bg-white/10 transition-all mt-1 ${!sidebarOpen && 'justify-center'}`}>
            <span>🚪</span>{sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-3">
            <a href="/track" target="_blank" rel="noreferrer" className="text-sm text-primary-600 hover:underline font-medium flex items-center gap-1">
              <span>🔗</span> Customer Tracking
            </a>
            <button
              onClick={() => navigate('/admin/orders/new')}
              className="btn-primary flex items-center gap-2"
            >
              <span>+</span> New Order
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
