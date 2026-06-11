import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

const emptyMeasure = { label: 'Standard', chest: '', waist: '', shoulder: '', sleeve: '', neck: '', hip: '', length: '', notes: '' };

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mModal, setMModal] = useState(false);
  const [editM, setEditM] = useState(null);
  const [mForm, setMForm] = useState(emptyMeasure);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    try {
      const r = await api.get(`/customers/${id}`);
      setData(r.data.data);
    } catch { toast.error('Failed to load'); }
    setLoading(false);
  };
  useEffect(() => { fetch(); }, [id]);

  const openAddM = () => { setEditM(null); setMForm(emptyMeasure); setMModal(true); };
  const openEditM = (m) => { setEditM(m); setMForm({ label: m.label, chest: m.chest || '', waist: m.waist || '', shoulder: m.shoulder || '', sleeve: m.sleeve || '', neck: m.neck || '', hip: m.hip || '', length: m.length || '', notes: m.notes || '' }); setMModal(true); };

  const saveMeasure = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editM) await api.put(`/customers/measurements/${editM._id}`, mForm);
      else await api.post(`/customers/${id}/measurements`, mForm);
      toast.success(editM ? 'Updated' : 'Saved');
      setMModal(false);
      fetch();
    } catch { toast.error('Save failed'); }
    setSaving(false);
  };

  const deleteMeasure = async (mid) => {
    if (!window.confirm('Delete measurement?')) return;
    await api.delete(`/customers/measurements/${mid}`);
    toast.success('Deleted');
    fetch();
  };

  if (loading) return <div className="text-center py-16 text-slate-400 animate-pulse">Loading…</div>;
  if (!data) return <div className="text-center py-16 text-red-500">Customer not found</div>;

  const { customer, orders, measurements } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/customers')} className="p-2 rounded-xl hover:bg-slate-200 transition-colors text-slate-500">←</button>
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">{customer.name}</h1>
          <p className="text-slate-500 text-sm">{customer.phone} {customer.address && `· ${customer.address}`}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-primary-900 rounded-2xl p-6 text-white">
          <p className="text-white/60 text-sm">Total Orders</p>
          <p className="text-4xl font-bold font-display mt-1">{orders.length}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Phone</p>
          <p className="text-xl font-semibold text-primary-900 mt-1">{customer.phone}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Address</p>
          <p className="text-xl font-semibold text-primary-900 mt-1">{customer.address || '—'}</p>
        </div>
      </div>

      {/* Measurements */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-primary-900">Measurements</h2>
          <button className="btn-primary text-xs py-1.5 px-3" onClick={openAddM}>+ Add</button>
        </div>
        {measurements.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <div className="text-4xl mb-2">📏</div>
            <p className="text-sm">No measurements yet</p>
            <button className="btn-primary mt-3 text-xs" onClick={openAddM}>Add Measurements</button>
          </div>
        ) : (
          <div className="space-y-3">
            {measurements.map(m => (
              <div key={m._id} className="border border-slate-100 rounded-xl p-4 hover:bg-slate-50">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-primary-900">{m.label}</span>
                  <div className="flex gap-2">
                    <button className="btn-secondary text-xs py-1 px-3" onClick={() => openEditM(m)}>Edit</button>
                    <button className="btn-danger text-xs py-1 px-3" onClick={() => deleteMeasure(m._id)}>Del</button>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-sm">
                  {[['Chest', m.chest], ['Waist', m.waist], ['Shoulder', m.shoulder], ['Sleeve', m.sleeve], ['Neck', m.neck], ['Hip', m.hip], ['Length', m.length]].filter(([, v]) => v).map(([l, v]) => (
                    <div key={l} className="bg-slate-50 rounded-lg p-2 text-center">
                      <p className="text-xs text-slate-500">{l}</p>
                      <p className="font-semibold text-slate-800">{v}"</p>
                    </div>
                  ))}
                </div>
                {m.notes && <p className="text-xs text-slate-500 mt-2">Notes: {m.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order History */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-primary-900">Order History</h2>
          <button className="btn-primary text-xs py-1.5 px-3" onClick={() => navigate('/admin/orders/new')}>+ New Order</button>
        </div>
        {orders.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">No orders yet</div>
        ) : (
          <div className="space-y-2">
            {orders.map(o => (
              <div key={o._id} className="flex items-center justify-between border border-slate-100 rounded-xl px-4 py-3 hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/admin/orders/${o._id}`)}>
                <div>
                  <span className="font-semibold text-primary-900 text-sm">{o.orderId}</span>
                  <span className="text-slate-500 text-sm ml-2">{o.product?.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500">{new Date(o.deliveryDate).toLocaleDateString()}</span>
                  <StatusBadge status={o.status} />
                  <span className="text-sm font-semibold text-primary-900">₹{o.price}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Measurement Modal */}
      <Modal isOpen={mModal} onClose={() => setMModal(false)} title={editM ? 'Edit Measurements' : 'Add Measurements'}>
        <form onSubmit={saveMeasure} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Label</label>
            <input type="text" className="input" placeholder="e.g. Standard, Wedding" value={mForm.label} onChange={e => setMForm({ ...mForm, label: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['chest', 'waist', 'shoulder', 'sleeve', 'neck', 'hip', 'length'].map(field => (
              <div key={field}>
                <label className="block text-sm font-medium text-slate-700 mb-1.5 capitalize">{field} (inches)</label>
                <input type="number" step="0.5" className="input" placeholder="0" value={mForm[field]} onChange={e => setMForm({ ...mForm, [field]: e.target.value })} />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
            <textarea className="input resize-none" rows={2} placeholder="Special instructions..." value={mForm.notes} onChange={e => setMForm({ ...mForm, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setMModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Measurements'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
