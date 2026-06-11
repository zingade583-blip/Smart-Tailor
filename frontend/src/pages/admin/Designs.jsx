import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';

const categories = ['Shirt Designs', 'Pant Designs', 'Kurta Designs', 'Blouse Designs', 'Other'];
const catColors = {
  'Shirt Designs': 'bg-blue-100 text-blue-700',
  'Pant Designs': 'bg-purple-100 text-purple-700',
  'Kurta Designs': 'bg-orange-100 text-orange-700',
  'Blouse Designs': 'bg-pink-100 text-pink-700',
  'Other': 'bg-slate-100 text-slate-600',
};

const emptyForm = { name: '', category: 'Shirt Designs', description: '' };
const BASE = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function Designs() {
  const [designs, setDesigns] = useState([]);
  const [filterCat, setFilterCat] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    try {
      const params = filterCat !== 'All' ? `?category=${encodeURIComponent(filterCat)}` : '';
      const { data } = await api.get(`/designs${params}`);
      setDesigns(data.data);
    } catch { toast.error('Failed to load designs'); }
    setLoading(false);
  };
  useEffect(() => { fetch(); }, [filterCat]);

  const openAdd = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setImageFile(null);
    setPreview(null);
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setEditTarget(d);
    setForm({ name: d.name, category: d.category, description: d.description || '' });
    setImageFile(null);
    setPreview(d.imageUrl ? `${BASE}${d.imageUrl}` : null);
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('category', form.category);
      fd.append('description', form.description);
      if (imageFile) fd.append('image', imageFile);

      if (editTarget) {
        await api.put(`/designs/${editTarget._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Design updated');
      } else {
        await api.post('/designs', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Design added');
      }
      setModalOpen(false);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this design?')) return;
    try { await api.delete(`/designs/${id}`); toast.success('Deleted'); fetch(); }
    catch { toast.error('Delete failed'); }
  };

  const filtered = filterCat === 'All' ? designs : designs.filter(d => d.category === filterCat);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">Design Catalog</h1>
          <p className="text-slate-500 text-sm mt-1">{designs.length} designs</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <span>+</span> Upload Design
        </button>
      </div>

      {/* Category filter */}
      <div className="card p-4">
        <div className="flex gap-2 flex-wrap">
          {['All', ...categories].map(c => (
            <button key={c} onClick={() => setFilterCat(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                ${filterCat === c ? 'bg-primary-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400 animate-pulse">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-4">🎨</div>
          <p>No designs yet</p>
          <button className="btn-primary mt-4" onClick={openAdd}>Upload First Design</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map(d => (
            <div key={d._id} className="card p-0 overflow-hidden hover:shadow-md transition-shadow group">
              <div className="relative aspect-square bg-slate-100">
                {d.imageUrl ? (
                  <img src={`${BASE}${d.imageUrl}`} alt={d.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl text-slate-300">🎨</div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button className="btn-secondary text-xs py-1 px-3" onClick={() => openEdit(d)}>Edit</button>
                  <button className="btn-danger text-xs py-1 px-3" onClick={() => handleDelete(d._id)}>Del</button>
                </div>
              </div>
              <div className="p-3">
                <p className="font-semibold text-slate-800 text-sm truncate">{d.name}</p>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full mt-1 inline-block ${catColors[d.category] || 'bg-slate-100 text-slate-600'}`}>
                  {d.category}
                </span>
                {d.description && <p className="text-xs text-slate-500 mt-1 truncate">{d.description}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Design' : 'Upload Design'}>
        <form onSubmit={handleSave} className="space-y-4">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Design Image</label>
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-primary-400 transition-colors">
              {preview ? (
                <div className="relative inline-block">
                  <img src={preview} alt="Preview" className="w-40 h-40 object-cover rounded-xl mx-auto" />
                  <button type="button" onClick={() => { setPreview(null); setImageFile(null); }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">✕</button>
                </div>
              ) : (
                <label className="cursor-pointer">
                  <div className="text-3xl mb-2">📸</div>
                  <p className="text-sm text-slate-500">Click to upload image</p>
                  <p className="text-xs text-slate-400 mt-1">Max 5MB · JPG, PNG, WebP</p>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Design Name *</label>
            <input type="text" className="input" placeholder="Embroidered Kurta Design" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
            <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea className="input resize-none" rows={2} placeholder="Brief description of the design…"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editTarget ? 'Update Design' : 'Upload Design'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
