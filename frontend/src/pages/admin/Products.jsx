import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';

const categories = ['Shirt', 'Pant', 'Kurta', 'Blouse', 'Sherwani', 'Custom'];
const catColors = { Shirt: 'bg-blue-100 text-blue-700', Pant: 'bg-purple-100 text-purple-700', Kurta: 'bg-orange-100 text-orange-700', Blouse: 'bg-pink-100 text-pink-700', Sherwani: 'bg-gold-100 text-amber-700', Custom: 'bg-slate-100 text-slate-700' };
const emptyForm = { name: '', category: 'Shirt', price: '', estimatedDays: 3, description: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    try { const { data } = await api.get('/products'); setProducts(data.data); } catch { toast.error('Failed to load'); }
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEditTarget(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (p) => { setEditTarget(p); setForm({ name: p.name, category: p.category, price: p.price, estimatedDays: p.estimatedDays, description: p.description || '' }); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTarget) await api.put(`/products/${editTarget._id}`, form);
      else await api.post('/products', form);
      toast.success(editTarget ? 'Updated' : 'Product added');
      setModalOpen(false);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete product?')) return;
    await api.delete(`/products/${id}`);
    toast.success('Deleted');
    fetch();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">Products</h1>
          <p className="text-slate-500 text-sm mt-1">{products.length} products</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><span>+</span> Add Product</button>
      </div>

      {loading ? <div className="text-center py-16 text-slate-400">Loading…</div> :
        products.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <div className="text-5xl mb-4">🧵</div>
            <button className="btn-primary mt-4" onClick={openAdd}>Add First Product</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map(p => (
              <div key={p._id} className="card hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${catColors[p.category] || 'bg-slate-100 text-slate-600'}`}>{p.category}</span>
                  <div className="flex gap-1">
                    <button className="btn-secondary py-1 px-2.5 text-xs" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn-danger py-1 px-2.5 text-xs" onClick={() => handleDelete(p._id)}>Del</button>
                  </div>
                </div>
                <h3 className="font-display font-semibold text-primary-900 text-lg">{p.name}</h3>
                {p.description && <p className="text-slate-500 text-sm mt-1">{p.description}</p>}
                <div className="flex items-center justify-between mt-4">
                  <span className="text-2xl font-bold text-primary-900">₹{p.price}</span>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">~{p.estimatedDays} days</span>
                </div>
              </div>
            ))}
          </div>
        )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Product' : 'Add Product'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Product Name *</label>
            <input type="text" className="input" placeholder="Classic Shirt" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
              <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Price (₹) *</label>
              <input type="number" className="input" placeholder="800" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required min="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Estimated Stitching Days *</label>
            <input type="number" className="input" placeholder="3" value={form.estimatedDays} onChange={e => setForm({ ...form, estimatedDays: e.target.value })} required min="1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea className="input resize-none" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editTarget ? 'Update' : 'Add Product'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
