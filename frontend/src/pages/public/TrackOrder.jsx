import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import ProgressStepper from '../../components/common/ProgressStepper';

export default function TrackOrder() {
  const { orderId: paramOrderId } = useParams();
  const navigate = useNavigate();
  const [inputId, setInputId] = useState(paramOrderId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  // Auto-search if orderId in URL
  useEffect(() => {
    if (paramOrderId) {
      handleSearch(null, paramOrderId);
    }
  }, [paramOrderId]);

  const handleSearch = async (e, id) => {
    if (e) e.preventDefault();
    const searchId = (id || inputId).trim().toUpperCase();
    if (!searchId) return;

    setLoading(true);
    setError('');
    setOrder(null);
    setSearched(true);

    try {
      const { data } = await api.get(`/orders/track/${searchId}`);
      setOrder(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Order not found. Please check the Order ID.');
    }
    setLoading(false);
  };

  const statusStep = { 'Order Created': 0, 'Stitching': 1, 'Ready': 2, 'Delivered': 3 };
  const daysLeft = order ? Math.ceil((new Date(order.deliveryDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-slate-800">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-5">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gold-500 rounded-xl flex items-center justify-center text-xl">✂</div>
            <div>
              <h1 className="font-display font-bold text-white text-xl">Smart Tailor</h1>
              <p className="text-white/50 text-xs">Order Tracking</p>
            </div>
          </div>
          <button onClick={() => navigate('/login')} className="text-white/60 hover:text-white text-sm transition-colors flex items-center gap-1">
            <span>🔐</span> Admin
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10 space-y-6">
        {/* Search Box */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
          <h2 className="font-display text-2xl font-bold text-white mb-2">Track Your Order</h2>
          <p className="text-white/60 text-sm mb-5">Enter the Order ID provided by your tailor</p>
          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              className="flex-1 bg-white/10 border border-white/20 text-white placeholder-white/40 rounded-xl px-4 py-3 text-sm
                focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent font-mono uppercase tracking-wider"
              placeholder="e.g. ST-2026-001"
              value={inputId}
              onChange={e => setInputId(e.target.value.toUpperCase())}
            />
            <button type="submit" disabled={loading}
              className="bg-gold-500 hover:bg-gold-400 text-primary-900 font-bold px-6 py-3 rounded-xl transition-all
                active:scale-95 disabled:opacity-60 text-sm whitespace-nowrap shadow-lg">
              {loading ? '…' : '🔍 Track'}
            </button>
          </form>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-10 border border-white/20 text-center">
            <div className="text-4xl mb-3 animate-pulse">✂</div>
            <p className="text-white/60 text-sm">Looking up your order…</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-500/20 backdrop-blur-md rounded-3xl p-6 border border-red-400/30 text-center">
            <div className="text-4xl mb-3">❌</div>
            <p className="text-white font-medium">{error}</p>
            <p className="text-white/60 text-sm mt-2">Double-check the Order ID and try again</p>
          </div>
        )}

        {/* Order Result */}
        {!loading && order && (
          <div className="space-y-4 animate-slide-up">
            {/* Order Header */}
            <div className="bg-white rounded-3xl p-6 shadow-2xl">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Order ID</p>
                  <h3 className="font-mono font-bold text-primary-900 text-2xl">{order.orderId}</h3>
                </div>
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5
                  ${order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                    order.status === 'Ready' ? 'bg-green-100 text-green-700' :
                    order.status === 'Stitching' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full
                    ${order.status === 'Delivered' ? 'bg-emerald-500' :
                      order.status === 'Ready' ? 'bg-green-500' :
                      order.status === 'Stitching' ? 'bg-amber-500' :
                      'bg-blue-500'}`} />
                  {order.status}
                </span>
              </div>

              {/* Customer & Product Info */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <p className="text-slate-400 text-xs font-medium mb-0.5">Customer</p>
                  <p className="font-semibold text-slate-800">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-medium mb-0.5">Product</p>
                  <p className="font-semibold text-slate-800">{order.product}</p>
                  {order.category && <p className="text-xs text-slate-500">{order.category}</p>}
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-medium mb-0.5">Order Date</p>
                  <p className="font-medium text-slate-700">{new Date(order.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-medium mb-0.5">Expected Delivery</p>
                  <p className={`font-medium ${daysLeft !== null && daysLeft < 0 && order.status !== 'Delivered' ? 'text-red-600' : 'text-slate-700'}`}>
                    {new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  {daysLeft !== null && order.status !== 'Delivered' && (
                    <p className={`text-xs mt-0.5 font-medium ${daysLeft < 0 ? 'text-red-500' : daysLeft === 0 ? 'text-amber-500' : 'text-slate-500'}`}>
                      {daysLeft < 0 ? `${Math.abs(daysLeft)} days overdue` :
                        daysLeft === 0 ? 'Due today!' :
                        `${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining`}
                    </p>
                  )}
                </div>
              </div>

              {/* Progress Stepper */}
              <div className="border-t border-slate-100 pt-5">
                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-3">Order Progress</p>
                <ProgressStepper status={order.status} />
              </div>
            </div>

            {/* Design Preview */}
            {order.designImage && (
              <div className="bg-white rounded-3xl p-5 shadow-xl">
                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-3">Selected Design</p>
                <div className="flex items-center gap-4">
                  <img src={`http://localhost:5000${order.designImage}`} alt={order.design}
                    className="w-20 h-20 object-cover rounded-xl border border-slate-200" />
                  <div>
                    <p className="font-semibold text-slate-800">{order.design}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Delivered message */}
            {order.status === 'Delivered' && (
              <div className="bg-emerald-500 rounded-3xl p-6 text-center shadow-xl">
                <div className="text-4xl mb-2">🎉</div>
                <h3 className="font-display font-bold text-white text-xl">Your order is delivered!</h3>
                <p className="text-emerald-100 text-sm mt-1">Thank you for choosing Smart Tailor</p>
              </div>
            )}

            {/* Status History */}
            {order.statusHistory?.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-xl">
                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-3">Status Timeline</p>
                <div className="space-y-2">
                  {[...order.statusHistory].reverse().map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-slate-50 last:border-0">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0
                          ${h.status === 'Delivered' ? 'bg-emerald-500' :
                            h.status === 'Ready' ? 'bg-green-500' :
                            h.status === 'Stitching' ? 'bg-amber-500' :
                            'bg-blue-500'}`} />
                        <span className="font-medium text-slate-700">{h.status}</span>
                        {h.note && <span className="text-slate-400 text-xs">· {h.note}</span>}
                      </div>
                      <span className="text-xs text-slate-400">{new Date(h.changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {order.notes && (
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-5 border border-white/20">
                <p className="text-white/60 text-xs font-medium uppercase tracking-wide mb-2">Notes from Tailor</p>
                <p className="text-white text-sm">{order.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* Instruction if no search yet */}
        {!searched && !loading && (
          <div className="bg-white/5 rounded-3xl p-8 border border-white/10 text-center">
            <div className="text-5xl mb-4">🧵</div>
            <p className="text-white/70 text-sm leading-relaxed">
              Your tailor will give you a unique Order ID like <span className="font-mono text-gold-400 font-semibold">ST-2026-001</span>.<br />
              Enter it above to see your order status and delivery date.
            </p>
          </div>
        )}
      </main>

      <footer className="text-center pb-8 text-white/30 text-xs">
        © {new Date().getFullYear()} Smart Tailor · Powered with ❤️
      </footer>
    </div>
  );
}
