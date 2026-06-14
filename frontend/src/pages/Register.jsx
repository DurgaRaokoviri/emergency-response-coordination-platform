import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const SPECIALIZATIONS = [
  { value: 'fire',     label: '🔥 Fire Fighting' },
  { value: 'medical',  label: '🚑 Medical / Paramedic' },
  { value: 'police',   label: '🚔 Police / Security' },
  { value: 'disaster', label: '⚠️ Disaster Relief' },
  { value: 'rescue',   label: '🪂 Search & Rescue' },
];


const ROLES = [
  {
    value: 'citizen',
    label: '🏠 Citizen',
    desc: 'Report emergencies in your area',
    color: 'border-blue-500 bg-blue-50',
  },
  {
    value: 'responder',
    label: '🚒 Responder',
    desc: 'Handle and resolve emergency calls',
    color: 'border-green-500 bg-green-50',
  },
  {
    value: 'admin',
    label: '🛡️ Admin',
    desc: 'Manage system, assign responders',
    color: 'border-purple-500 bg-purple-50',
  },
];

export default function Register() {
  const { register, loading } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'citizen',
    phone: '',
    address: '',
    specialization: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim())        { setError('Name is required'); return; }
    if (!form.email.trim())       { setError('Email is required'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.role === 'responder' && !form.specialization) {
      setError('Please select a specialization for responder role');
      return;
    }

    try {
      const { confirmPassword, ...payload } = form;
      if (payload.role !== 'responder') delete payload.specialization;
      if (!payload.phone)   delete payload.phone;
      if (!payload.address) delete payload.address;
      await register(payload);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8">

        
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Join the Emergency Response Network</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="input"
                placeholder="John Doe"
                disabled={loading}
              />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="input"
                placeholder="+91 9999999999"
                disabled={loading}
              />
            </div>
          </div>

          
          <div>
            <label className="label">Email Address *</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="input"
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
            />
          </div>

          
          <div>
            <label className="label">Address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className="input"
              placeholder="Your city / area"
              disabled={loading}
            />
          </div>

          
          <div>
            <label className="label">Register as *</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ROLES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, role: opt.value, specialization: '' }))
                  }
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    form.role === opt.value
                      ? opt.color
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="font-semibold text-sm text-gray-900">{opt.label}</div>
                  <div className="text-xs text-gray-500 mt-1 leading-snug">{opt.desc}</div>
                </button>
              ))}
            </div>

           
            {form.role === 'admin' && (
              <p className="text-xs text-purple-600 mt-2 bg-purple-50 rounded-lg px-3 py-2">
                ⚠️ Admin accounts have full system access — assign responders, view all emergencies, manage users.
              </p>
            )}
            {form.role === 'responder' && (
              <p className="text-xs text-green-600 mt-2 bg-green-50 rounded-lg px-3 py-2">
                🚒 Responders are assigned to emergencies by admins and can mark them as resolved.
              </p>
            )}
            {form.role === 'citizen' && (
              <p className="text-xs text-blue-600 mt-2 bg-blue-50 rounded-lg px-3 py-2">
                🏠 Citizens can report emergencies and track their status in real time.
              </p>
            )}
          </div>

          
          {form.role === 'responder' && (
            <div>
              <label className="label">Specialization *</label>
              <select
                name="specialization"
                value={form.specialization}
                onChange={handleChange}
                className="input"
                disabled={loading}
              >
                <option value="">— Select your specialization —</option>
                {SPECIALIZATIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          )}

          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Password *</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input pr-10"
                  placeholder="Min 6 characters"
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Confirm Password *</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="input pr-10"
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5 mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating account...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <UserPlus size={18} /> Create Account
              </span>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
