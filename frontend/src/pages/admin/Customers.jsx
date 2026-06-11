import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';

const emptyForm = { name: '', phone: '', address: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const fetchCustomers = useCallback(async () => {
    try {
      const { data } = await api.get(`/customers${search ? `?search=${search}` : ''}`);
      setCustomers(data.data);
    } catch { toast.error('Failed to load customers'); }
    setLoading(false);
  }, [search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const openAdd = () => { setEditTarget(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (c) => { setEditTarget(c); setForm({ name: c.name, phone: c.phone, address: c.address || '' }); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTarget) {
        await api.put(`/customers/${editTarget._id}`, form);
        toast.success('Customer updated');
      } else {
        await api.post('/customers', form);
        toast.success('Customer added');
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return;
    try { await api.delete(`/customers/${id}`); toast.success('Deleted'); fetchCustomers(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">Customers</h1>
          <p className="text-slate-500 text-sm mt-1">{customers.length} total customers</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <span>+</span> Add Customer
        </button>
      </div>

      <div className="card p-4">
        <input className="input max-w-sm" placeholder="🔍  Search by name or phone..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading…</div>
      ) : customers.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <div className="text-5xl mb-4">👥</div>
          <p>No customers found</p>
          <button className="btn-primary mt-4" onClick={openAdd}>Add First Customer</button>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Name', 'Phone', 'Address', 'Actions'].map(h => (
                  <th key={h} className="text-left px-6 py-3.5 text-slate-600 font-semibold text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map(c => (
                <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold text-sm">
                        {c.name[0].toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-800">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                  <td className="px-6 py-4 text-slate-500 max-w-xs truncate">{c.address || '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="btn-secondary py-1.5 px-3 text-xs" onClick={() => navigate(`/admin/customers/${c._id}`)}>View</button>
                      <button className="btn-secondary py-1.5 px-3 text-xs" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn-danger py-1.5 px-3 text-xs" onClick={() => handleDelete(c._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? 'Edit Customer' : 'Add Customer'}>
        <form onSubmit={handleSave} className="space-y-4">
          {[{ label: 'Full Name', key: 'name', type: 'text', placeholder: 'Rajesh Kumar' },
            { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '9876543210' },
            { label: 'Address', key: 'address', type: 'text', placeholder: 'Street, City' }].map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
              <input type={type} className="input" placeholder={placeholder}
                value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required={key !== 'address'} />
            </div>
          ))}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : editTarget ? 'Update' : 'Add Customer'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
