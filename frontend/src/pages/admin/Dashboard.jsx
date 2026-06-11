import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import StatusBadge from '../../components/common/StatusBadge';

const StatCard = ({ label, value, icon, color, sub }) => (
  <div className={`card hover:shadow-md transition-shadow cursor-default`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <p className={`text-3xl font-bold mt-1 font-display ${color || 'text-primary-900'}`}>{value ?? '—'}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">{icon}</div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/stats').then(r => { setStats(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-pulse">✂</div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your shop overview for today</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Customers" value={stats?.totalCustomers} icon="👥" />
        <StatCard label="Total Orders" value={stats?.totalOrders} icon="📋" />
        <StatCard label="Pending Orders" value={stats?.pendingOrders} icon="⏳" color="text-amber-600" />
        <StatCard label="Delivered" value={stats?.deliveredOrders} icon="✅" color="text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatCard label="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`} icon="💰" color="text-primary-900" />
        <StatCard label="Due Today" value={stats?.dueToday?.length || 0} icon="📅" color={stats?.dueToday?.length > 0 ? 'text-red-600' : 'text-slate-800'} />
        <StatCard label="Overdue" value={stats?.overdueOrders?.length || 0} icon="⚠️" color={stats?.overdueOrders?.length > 0 ? 'text-red-600' : 'text-slate-800'} />
      </div>

      {/* Alerts Row */}
      {(stats?.dueToday?.length > 0 || stats?.dueTomorrow?.length > 0 || stats?.overdueOrders?.length > 0) && (
        <div className="space-y-3">
          {stats?.overdueOrders?.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
              <h3 className="font-semibold text-red-700 mb-2 flex items-center gap-2">⚠️ Overdue Orders ({stats.overdueOrders.length})</h3>
              <div className="space-y-2">
                {stats.overdueOrders.slice(0, 3).map(o => (
                  <div key={o._id} className="flex items-center justify-between bg-white rounded-xl px-4 py-2.5 cursor-pointer hover:bg-red-50" onClick={() => navigate(`/admin/orders/${o._id}`)}>
                    <div>
                      <span className="font-semibold text-sm text-primary-900">{o.orderId}</span>
                      <span className="text-slate-500 text-sm"> – {o.customer?.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-red-500">{new Date(o.deliveryDate).toLocaleDateString()}</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stats?.dueToday?.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <h3 className="font-semibold text-amber-700 mb-2 flex items-center gap-2">📅 Due Today ({stats.dueToday.length})</h3>
              <div className="space-y-2">
                {stats.dueToday.slice(0, 3).map(o => (
                  <div key={o._id} className="flex items-center justify-between bg-white rounded-xl px-4 py-2.5 cursor-pointer hover:bg-amber-50" onClick={() => navigate(`/admin/orders/${o._id}`)}>
                    <span className="font-semibold text-sm text-primary-900">{o.orderId}</span>
                    <span className="text-slate-500 text-sm">{o.customer?.name}</span>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {stats?.dueTomorrow?.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <h3 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">📆 Due Tomorrow ({stats.dueTomorrow.length})</h3>
              <div className="space-y-2">
                {stats.dueTomorrow.slice(0, 3).map(o => (
                  <div key={o._id} className="flex items-center justify-between bg-white rounded-xl px-4 py-2.5 cursor-pointer hover:bg-blue-50" onClick={() => navigate(`/admin/orders/${o._id}`)}>
                    <span className="font-semibold text-sm text-primary-900">{o.orderId}</span>
                    <span className="text-slate-500 text-sm">{o.customer?.name}</span>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Top Products */}
      {stats?.topProducts?.length > 0 && (
        <div className="card">
          <h3 className="font-display text-lg font-semibold text-primary-900 mb-4">🏆 Most Ordered Products</h3>
          <div className="space-y-3">
            {stats.topProducts.map((p, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="w-7 h-7 bg-primary-100 rounded-lg text-primary-900 font-bold text-sm flex items-center justify-center">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-800 text-sm">{p.product?.name}</span>
                    <span className="text-sm font-semibold text-primary-900">{p.count} orders</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full">
                    <div className="h-full bg-primary-900 rounded-full" style={{ width: `${Math.min(100, (p.count / (stats.topProducts[0]?.count || 1)) * 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
