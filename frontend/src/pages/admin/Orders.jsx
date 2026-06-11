import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/common/StatusBadge';

const statuses = ['All', 'Order Created', 'Stitching', 'Ready', 'Delivered'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetch = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filter !== 'All') params.set('status', filter);
      if (search) params.set('search', search);
      const { data } = await api.get(`/orders?${params}`);
      setOrders(data.data);
    } catch { toast.error('Failed to load orders'); }
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this order?')) return;
    try { await api.delete(`/orders/${id}`); toast.success('Deleted'); fetch(); }
    catch { toast.error('Delete failed'); }
  };

  const isOverdue = (order) => order.status !== 'Delivered' && new Date(order.deliveryDate) < new Date();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">Orders</h1>
          <p className="text-slate-500 text-sm mt-1">{orders.length} orders</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => navigate('/admin/orders/new')}>
          <span>+</span> Create Order
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <input className="input max-w-xs" placeholder="🔍  Search by ID or customer..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="flex gap-1 flex-wrap">
          {statuses.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${filter === s ? 'bg-primary-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 animate-pulse">Loading…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-4">📋</div>
          <p>No orders found</p>
          <button className="btn-primary mt-4" onClick={() => navigate('/admin/orders/new')}>Create First Order</button>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Order ID', 'Customer', 'Product', 'Delivery', 'Price', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-slate-600 font-semibold text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map(o => (
                <tr key={o._id} className={`hover:bg-slate-50 transition-colors cursor-pointer ${isOverdue(o) ? 'bg-red-50/50' : ''}`} onClick={() => navigate(`/admin/orders/${o._id}`)}>
                  <td className="px-5 py-4">
                    <span className="font-mono font-semibold text-primary-900">{o.orderId}</span>
                    {isOverdue(o) && <span className="ml-2 text-red-500 text-xs">⚠ Overdue</span>}
                  </td>
                  <td className="px-5 py-4 font-medium text-slate-800">{o.customer?.name}</td>
                  <td className="px-5 py-4 text-slate-600">{o.product?.name}</td>
                  <td className={`px-5 py-4 ${isOverdue(o) ? 'text-red-600 font-medium' : 'text-slate-600'}`}>
                    {new Date(o.deliveryDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4 font-semibold text-primary-900">₹{o.price}</td>
                  <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                  <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                    <div className="flex gap-2">
                      <button className="btn-secondary py-1 px-2.5 text-xs" onClick={() => navigate(`/admin/orders/${o._id}`)}>View</button>
                      <button className="btn-danger py-1 px-2.5 text-xs" onClick={(e) => handleDelete(o._id, e)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
