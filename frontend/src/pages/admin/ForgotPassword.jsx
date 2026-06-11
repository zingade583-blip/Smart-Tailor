import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset email sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send email');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-primary-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-500 rounded-2xl mb-4"><span className="text-3xl">✂</span></div>
          <h1 className="font-display text-4xl font-bold text-white">Smart Tailor</h1>
        </div>
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {sent ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📧</div>
              <h2 className="font-display text-xl font-semibold text-primary-900 mb-2">Check your email</h2>
              <p className="text-slate-500 text-sm mb-6">We sent a password reset link to <strong>{email}</strong></p>
              <Link to="/login" className="btn-primary inline-block">Back to Login</Link>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl font-semibold text-primary-900 mb-2">Forgot Password</h2>
              <p className="text-slate-500 text-sm mb-6">Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="email" className="input" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <button type="submit" className="btn-primary w-full py-3" disabled={loading}>{loading ? 'Sending…' : 'Send Reset Link'}</button>
              </form>
              <p className="text-center text-sm text-slate-500 mt-6"><Link to="/login" className="text-primary-600 hover:underline">← Back to Login</Link></p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
