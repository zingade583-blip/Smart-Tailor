import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/common/StatusBadge';
import ProgressStepper from '../../components/common/ProgressStepper';

const statuses = ['Order Created', 'Stitching', 'Ready', 'Delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetch = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.data);
    } catch { toast.error('Order not found'); }
    setLoading(false);
  };
  useEffect(() => { fetch(); }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetch();
    } catch { toast.error('Update failed'); }
    setUpdating(false);
  };

  const downloadInvoice = () => {
    window.open(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/orders/invoice/${order.orderId}`, '_blank');
  };

  if (loading) return <div className="text-center py-16 text-slate-400 animate-pulse">Loading…</div>;
  if (!order) return <div className="text-center py-16 text-red-500">Order not found</div>;

  const isOverdue = order.status !== 'Delivered' && new Date(order.deliveryDate) < new Date();

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/admin/orders')} className="p-2 rounded-xl hover:bg-slate-200 transition-colors text-slate-500">←</button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-bold text-primary-900 font-mono">{order.orderId}</h1>
              <StatusBadge status={order.status} />
              {isOverdue && <span className="text-xs text-white bg-red-500 rounded-full px-2.5 py-1 font-medium">⚠ Overdue</span>}
            </div>
            <p className="text-slate-500 text-sm mt-0.5">Created {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary flex items-center gap-2 text-sm" onClick={downloadInvoice}>📄 Invoice PDF</button>
          <a href={`/track/${order.orderId}`} target="_blank" rel="noreferrer" className="btn-secondary text-sm flex items-center gap-2">🔗 Track Link</a>
        </div>
      </div>

      {/* Progress */}
      <div className="card">
        <h2 className="font-semibold text-primary-900 mb-4">Order Progress</h2>
        <ProgressStepper status={order.status} />

        {/* Status update buttons */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {statuses.map(s => (
            <button key={s} disabled={order.status === s || updating}
              onClick={() => updateStatus(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                ${order.status === s ? 'bg-primary-900 text-white cursor-default' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer */}
        <div className="card">
          <h2 className="font-semibold text-primary-900 mb-3">Customer</h2>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-700">
              {order.customer?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{order.customer?.name}</p>
              <p className="text-slate-500 text-sm">{order.customer?.phone}</p>
            </div>
          </div>
          <button className="btn-secondary text-xs py-1.5" onClick={() => navigate(`/admin/customers/${order.customer?._id}`)}>View Profile →</button>
        </div>

        {/* Product */}
        <div className="card">
          <h2 className="font-semibold text-primary-900 mb-3">Product</h2>
          <p className="font-semibold text-slate-800">{order.product?.name}</p>
          <p className="text-slate-500 text-sm">{order.product?.category}</p>
          <div className="mt-3 flex gap-4">
            <div>
              <p className="text-xs text-slate-500">Price</p>
              <p className="font-bold text-primary-900 text-lg">₹{order.price}</p>
            </div>
            {order.advancePaid > 0 && (
              <div>
                <p className="text-xs text-slate-500">Advance</p>
                <p className="font-semibold text-emerald-600">₹{order.advancePaid}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-500">Balance</p>
              <p className="font-semibold text-slate-700">₹{order.price - (order.advancePaid || 0)}</p>
            </div>
          </div>
        </div>

        {/* Delivery */}
        <div className={`card ${isOverdue ? 'border-red-200 bg-red-50' : ''}`}>
          <h2 className="font-semibold text-primary-900 mb-3">Delivery Date</h2>
          <p className={`text-2xl font-bold font-display ${isOverdue ? 'text-red-600' : 'text-primary-900'}`}>
            {new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          {isOverdue && <p className="text-red-500 text-sm mt-1">⚠ This order is past due date</p>}
          {order.worker && <p className="text-slate-500 text-sm mt-2">👷 Assigned to: {order.worker.name}</p>}
        </div>

        {/* Measurements */}
        {order.measurement && (
          <div className="card">
            <h2 className="font-semibold text-primary-900 mb-3">Measurements</h2>
            <div className="grid grid-cols-3 gap-2">
              {[['Chest', order.measurement.chest], ['Waist', order.measurement.waist], ['Shoulder', order.measurement.shoulder],
                ['Sleeve', order.measurement.sleeve], ['Neck', order.measurement.neck], ['Hip', order.measurement.hip], ['Length', order.measurement.length]]
                .filter(([, v]) => v)
                .map(([l, v]) => (
                  <div key={l} className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-xs text-slate-500">{l}</p>
                    <p className="font-semibold text-slate-800 text-sm">{v}"</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Design */}
      {order.design && (
        <div className="card">
          <h2 className="font-semibold text-primary-900 mb-3">Selected Design</h2>
          <div className="flex items-center gap-4">
            {order.design.imageUrl && (
              <img src={`http://localhost:5000${order.design.imageUrl}`} alt={order.design.name}
                className="w-20 h-20 rounded-xl object-cover border border-slate-200" />
            )}
            <div>
              <p className="font-semibold text-slate-800">{order.design.name}</p>
              <p className="text-slate-500 text-sm">{order.design.category}</p>
            </div>
          </div>
        </div>
      )}

      {/* Notes */}
      {order.notes && (
        <div className="card bg-amber-50 border-amber-100">
          <h2 className="font-semibold text-amber-800 mb-2">📝 Notes</h2>
          <p className="text-slate-700 text-sm">{order.notes}</p>
        </div>
      )}

      {/* QR Code */}
      {order.qrCode && (
        <div className="card text-center max-w-xs">
          <h2 className="font-semibold text-primary-900 mb-3">QR Code</h2>
          <img src={order.qrCode} alt="QR Code" className="w-32 h-32 mx-auto rounded-xl border border-slate-200" />
          <p className="text-xs text-slate-500 mt-2">Customer can scan to track order</p>
          <p className="font-mono text-xs text-primary-600 mt-1">/track/{order.orderId}</p>
        </div>
      )}

      {/* Status History */}
      {order.statusHistory?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-primary-900 mb-3">Status History</h2>
          <div className="space-y-2">
            {[...order.statusHistory].reverse().map((h, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <StatusBadge status={h.status} />
                <span className="text-xs text-slate-400">{new Date(h.changedAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
