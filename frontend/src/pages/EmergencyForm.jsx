import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, MapPin, Send, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const TYPES = ['fire', 'medical', 'police', 'disaster', 'other'];
const PRIORITIES = ['low', 'medium', 'high'];

const TYPE_INFO = {
  fire:     { icon: '🔥', label: 'Fire',     desc: 'Building fire, forest fire, or any fire emergency' },
  medical:  { icon: '🚑', label: 'Medical',  desc: 'Medical emergency, accident, or health crisis' },
  police:   { icon: '🚔', label: 'Police',   desc: 'Crime, theft, violence, or law enforcement needed' },
  disaster: { icon: '⚠️', label: 'Disaster', desc: 'Natural disaster, flooding, earthquake, or storm' },
  other:    { icon: '🆘', label: 'Other',    desc: 'Any other emergency situation' },
};

export default function EmergencyForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ type: '', description: '', location: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.type) { setError('Please select an emergency type'); return; }
    if (!form.description.trim()) { setError('Please describe the emergency'); return; }
    if (!form.location.trim()) { setError('Please provide the location'); return; }

    setLoading(true);
    try {
      const { data } = await api.post('/emergencies', {
        type: form.type,
        description: form.description.trim(),
        location: form.location.trim(),
        priority: form.priority,
      });
      toast.success('Emergency reported successfully!');
      
      if (user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(`/emergency/${data.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to report emergency. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
    
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Report Emergency</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Fill in the details. Help will be dispatched as soon as possible.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
          <AlertTriangle size={16} className="flex-shrink-0" /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">
            Emergency Type <span className="text-red-500">*</span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {TYPES.map((type) => {
              const info = TYPE_INFO[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, type }))}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    form.type === type
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-2xl mb-2">{info.icon}</div>
                  <div className="font-semibold text-sm text-gray-900">{info.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">{info.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">
            Priority Level <span className="text-red-500">*</span>
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, priority: p }))}
                className={`py-3 px-4 rounded-lg border-2 text-sm font-semibold capitalize transition-all ${
                  form.priority === p
                    ? p === 'high'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : p === 'medium'
                      ? 'border-orange-400 bg-orange-50 text-orange-700'
                      : 'border-gray-400 bg-gray-50 text-gray-700'
                    : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600'
                }`}
              >
                {p === 'high' ? '🔴 High' : p === 'medium' ? '🟡 Medium' : '🟢 Low'}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">
            High = life threatening · Medium = urgent but stable · Low = non-urgent
          </p>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">
            Location <span className="text-red-500">*</span>
          </h2>
          <div className="relative">
            <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              className="input pl-10"
              placeholder="Street address, landmark, area name..."
              required
            />
          </div>
        </div>

        
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">
            Description <span className="text-red-500">*</span>
          </h2>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="input resize-none"
            rows={4}
            placeholder="Describe what happened. Include: number of people involved, any immediate dangers, what kind of help is needed..."
            maxLength={1000}
            required
          />
          <p className="text-xs text-gray-400 mt-2 text-right">{form.description.length}/1000</p>
        </div>

        
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary flex-1 py-3"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !form.type}
            className="btn-danger flex-1 py-3 text-base"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Send size={18} /> Report Emergency
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
