import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const emptyForm = { name: '', phone: '', skill: '' };
const skillOptions = ['Stitching', 'Embroidery', 'Cutting', 'Finishing', 'Tailoring', 'Alterations', 'Other'];

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [ordersModal, setOrdersModal] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [workerOrders, setWorkerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const fetch = async () => {
    try { const { data } = await api.get('/workers'); setWorkers(data.data); }
    catch { toast.error('Failed to load workers'); }
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEditTarget(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (w) => { setEditTarget(w); setForm({ name: w.name, phone: w.phone, skill: w.skill }); setModalOpen(true); };

  const viewOrders = async (w) => {
    setSelectedWorker(w);
    setOrdersModal(true);
    setOrdersLoading(true);
    try {
      const { data } = await api.get(`/workers/${w._id}/orders`);
      setWorkerOrders(data.data);
    } catch { toast.error('Failed to load orders'); }
    setOrdersLoading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTarget) await api.put(`/workers/${editTarget._id}`, form);
      else await api.post('/workers', form);
      toast.success(editTarget ? 'Worker updated' : 'Worker added');
      setModalOpen(false);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this worker?')) return;
    try { await api.delete(`/workers/${id}`); toast.success('Worker removed'); fetch(); }
    catch { toast.error('Delete failed'); }
  };

  const skillColor = {
    'Stitching': 'bg-blue-100 text-blue-700',
    'Embroidery': 'bg-pink-100 text-pink-700',
    'Cutting': 'bg-orange-100 text-orange-700',
    'Finishing': 'bg-emerald-100 text-emerald-700',
    'Tailoring': 'bg-purple-100 text-purple-700',
    'Alterations': 'bg-amber-100 text-amber-700',
    'Other': 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">Workers</h1>
          <p className="text-slate-500 text-sm mt-1">{workers.length} workers</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <span>+</span> Add Worker
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 animate-pulse">Loading…</div>
      ) : workers.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-4">👷</div>
          <p>No workers added yet</p>
          <button className="btn-primary mt-4" onClick={openAdd}>Add First Worker</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workers.map(w => (
            <div key={w._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-primary-700 font-bold text-xl">
                  {w.name[0].toUpperCase()}
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${skillColor[w.skill] || 'bg-slate-100 text-slate-600'}`}>
                  {w.skill}
                </span>
              </div>
              <h3 className="font-display font-semibold text-primary-900 text-lg">{w.name}</h3>
              <p className="text-slate-500 text-sm mt-0.5 flex items-center gap-1">
                <span>📞</span> {w.phone}
              </p>
              <div className="flex gap-2 mt-4">
                <button className="btn-secondary text-xs py-1.5 px-3 flex-1" onClick={() => viewOrders(w)}>
                  View Orders
                </button>
                <button className="btn-secondary text-xs py-1.5 px-3" onClick={() => openEdit(w)}>Edit</button>
                <button className="btn-danger text-xs py-1.5 px-3" onClick={() => handleDelete(w._id)}>Del</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Worker' : 'Add Worker'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name *</label>
            <input type="text" className="input" placeholder="Raju Stitcher" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone Number *</label>
            <input type="tel" className="input" placeholder="9876543210" value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Skill *</label>
            <select className="input" value={form.skill} onChange={e => setForm({ ...form, skill: e.target.value })} required>
              <option value="">Select skill</option>
              {skillOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editTarget ? 'Update Worker' : 'Add Worker'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Worker Orders Modal */}
      <Modal isOpen={ordersModal} onClose={() => setOrdersModal(false)} title={`Orders – ${selectedWorker?.name}`} size="lg">
        {ordersLoading ? (
          <div className="text-center py-8 text-slate-400">Loading orders…</div>
        ) : workerOrders.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <div className="text-4xl mb-2">📋</div>
            <p>No orders assigned yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {workerOrders.map(o => (
              <div key={o._id} className="flex items-center justify-between border border-slate-100 rounded-xl px-4 py-3 hover:bg-slate-50">
                <div>
                  <span className="font-mono font-semibold text-primary-900 text-sm">{o.orderId}</span>
                  <span className="text-slate-500 text-sm ml-2">– {o.customer?.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">{new Date(o.deliveryDate).toLocaleDateString()}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
