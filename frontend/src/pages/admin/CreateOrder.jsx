import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function CreateOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customer: '', product: '', design: '', measurement: '', worker: '',
    price: '', advancePaid: '', deliveryDate: '', notes: '',
  });

  useEffect(() => {
    Promise.all([
      api.get('/customers'),
      api.get('/products'),
      api.get('/designs'),
      api.get('/workers'),
    ]).then(([c, p, d, w]) => {
      setCustomers(c.data.data);
      setProducts(p.data.data);
      setDesigns(d.data.data);
      setWorkers(w.data.data);
    });
  }, []);

  useEffect(() => {
    if (form.customer) {
      api.get(`/customers/${form.customer}/measurements`).then(r => setMeasurements(r.data.data));
    } else {
      setMeasurements([]);
      setForm(f => ({ ...f, measurement: '' }));
    }
  }, [form.customer]);

  useEffect(() => {
    if (form.product) {
      const p = products.find(p => p._id === form.product);
      if (p) {
        const del = new Date();
        del.setDate(del.getDate() + p.estimatedDays);
        setForm(f => ({ ...f, price: p.price, deliveryDate: del.toISOString().split('T')[0] }));
      }
    }
  }, [form.product, products]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''));
      const { data } = await api.post('/orders', payload);
      toast.success(`Order ${data.data.orderId} created!`);
      navigate(`/admin/orders/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create order');
    }
    setSaving(false);
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/orders')} className="p-2 rounded-xl hover:bg-slate-200 transition-colors text-slate-500">←</button>
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-900">Create Order</h1>
          <p className="text-slate-500 text-sm mt-0.5">Fill in the order details below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card space-y-4">
          <h2 className="font-semibold text-primary-900">Customer & Product</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Customer *</label>
              <select className="input" value={form.customer} onChange={set('customer')} required>
                <option value="">Select customer</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name} – {c.phone}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Product *</label>
              <select className="input" value={form.product} onChange={set('product')} required>
                <option value="">Select product</option>
                {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.category}) – ₹{p.price}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Design (optional)</label>
              <select className="input" value={form.design} onChange={set('design')}>
                <option value="">No design selected</option>
                {designs.map(d => <option key={d._id} value={d._id}>{d.name} ({d.category})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Assign Worker (optional)</label>
              <select className="input" value={form.worker} onChange={set('worker')}>
                <option value="">Unassigned</option>
                {workers.map(w => <option key={w._id} value={w._id}>{w.name} – {w.skill}</option>)}
              </select>
            </div>
          </div>

          {measurements.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Measurements</label>
              <select className="input" value={form.measurement} onChange={set('measurement')}>
                <option value="">No measurement</option>
                {measurements.map(m => <option key={m._id} value={m._id}>{m.label} – Chest: {m.chest}", Waist: {m.waist}"</option>)}
              </select>
            </div>
          )}
          {form.customer && measurements.length === 0 && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              ⚠ No measurements for this customer. <button type="button" className="underline font-medium" onClick={() => navigate(`/admin/customers/${form.customer}`)}>Add measurements →</button>
            </p>
          )}
        </div>

        <div className="card space-y-4">
          <h2 className="font-semibold text-primary-900">Pricing & Delivery</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Price (₹) *</label>
              <input type="number" className="input" placeholder="800" value={form.price} onChange={set('price')} required min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Advance Paid (₹)</label>
              <input type="number" className="input" placeholder="0" value={form.advancePaid} onChange={set('advancePaid')} min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Delivery Date *</label>
              <input type="date" className="input" value={form.deliveryDate} onChange={set('deliveryDate')} required min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>
        </div>

        <div className="card">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes (optional)</label>
          <textarea className="input resize-none" rows={3} placeholder="Special instructions, customer preferences..." value={form.notes} onChange={set('notes')} />
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin/orders')}>Cancel</button>
          <button type="submit" className="btn-primary px-6" disabled={saving}>
            {saving ? 'Creating order…' : '✓ Create Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
