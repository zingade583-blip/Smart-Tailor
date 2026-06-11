import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#1a1a2e', '#6172f5', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

const StatCard = ({ label, value, icon, sub, color = 'text-primary-900' }) => (
  <div className="card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        <p className={`text-3xl font-bold mt-1 font-display ${color}`}>{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">{icon}</div>
    </div>
  </div>
);

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(r => { setStats(r.data.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load analytics'); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-pulse">📊</div>
    </div>
  );

  // Process monthly data for charts
  const monthlyData = (stats?.monthlyOrders || []).map(item => ({
    month: MONTHS[item._id.month - 1],
    year: item._id.year,
    orders: item.count,
    revenue: item.revenue,
    label: `${MONTHS[item._id.month - 1]} ${item._id.year}`,
  }));

  // Pie chart data for order statuses
  const statusData = [
    { name: 'Pending', value: stats?.pendingOrders || 0 },
    { name: 'Delivered', value: stats?.deliveredOrders || 0 },
  ].filter(d => d.value > 0);

  // Top products for bar chart
  const productData = (stats?.topProducts || []).map(p => ({
    name: p.product?.name || 'Unknown',
    orders: p.count,
  }));

  const avgOrderValue = stats?.totalOrders > 0
    ? Math.round((stats?.totalRevenue || 0) / stats.totalOrders)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary-900">Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Business insights at a glance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`} icon="💰" />
        <StatCard label="Total Orders" value={stats?.totalOrders || 0} icon="📋" />
        <StatCard label="Avg. Order Value" value={`₹${avgOrderValue.toLocaleString()}`} icon="📈" color="text-emerald-600" />
        <StatCard label="Total Customers" value={stats?.totalCustomers || 0} icon="👥" color="text-primary-600" />
      </div>

      {/* Revenue & Orders Line Chart */}
      {monthlyData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="font-display text-lg font-semibold text-primary-900 mb-4">Monthly Revenue (₹)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={v => `₹${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`} />
                <Tooltip
                  formatter={(v) => [`₹${v.toLocaleString()}`, 'Revenue']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '13px' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#1a1a2e" strokeWidth={2.5}
                  dot={{ fill: '#1a1a2e', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="font-display text-lg font-semibold text-primary-900 mb-4">Orders Per Month</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  formatter={(v) => [v, 'Orders']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '13px' }}
                />
                <Bar dataKey="orders" fill="#6172f5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products Bar */}
        {productData.length > 0 && (
          <div className="card">
            <h2 className="font-display text-lg font-semibold text-primary-900 mb-4">🏆 Top Products</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={productData} layout="vertical" barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v) => [v, 'Orders']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '13px' }}
                />
                <Bar dataKey="orders" fill="#1a1a2e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Status Pie */}
        {statusData.length > 0 && (
          <div className="card">
            <h2 className="font-display text-lg font-semibold text-primary-900 mb-4">Order Status Split</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                  dataKey="value" paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: '13px' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '13px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Delivery alerts summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`card border-l-4 ${stats?.overdueOrders?.length > 0 ? 'border-red-400 bg-red-50' : 'border-slate-200'}`}>
          <p className="text-sm font-medium text-slate-600">Overdue Orders</p>
          <p className={`text-4xl font-bold font-display mt-1 ${stats?.overdueOrders?.length > 0 ? 'text-red-600' : 'text-slate-400'}`}>
            {stats?.overdueOrders?.length || 0}
          </p>
        </div>
        <div className={`card border-l-4 ${stats?.dueToday?.length > 0 ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
          <p className="text-sm font-medium text-slate-600">Due Today</p>
          <p className={`text-4xl font-bold font-display mt-1 ${stats?.dueToday?.length > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
            {stats?.dueToday?.length || 0}
          </p>
        </div>
        <div className="card border-l-4 border-blue-300 bg-blue-50">
          <p className="text-sm font-medium text-slate-600">Due Tomorrow</p>
          <p className="text-4xl font-bold font-display mt-1 text-blue-600">{stats?.dueTomorrow?.length || 0}</p>
        </div>
      </div>

      {monthlyData.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📊</div>
          <p className="text-slate-500">No data yet. Start creating orders to see analytics.</p>
        </div>
      )}
    </div>
  );
}
