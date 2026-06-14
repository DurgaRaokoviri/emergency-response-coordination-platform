import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Clock, User, AlertTriangle,
  CheckCircle2, Trash2, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { StatusBadge, PriorityBadge, TypeBadge } from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { Link } from 'react-router-dom';

const TYPE_ICONS = { fire: '🔥', medical: '🚑', police: '🚔', disaster: '⚠️', other: '🆘' };

function timeAgo(date) {
  if (!date) return '—';
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(date).toLocaleDateString();
}

export default function EmergencyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [emergency, setEmergency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchEmergency = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/emergencies/${id}`);
      setEmergency(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Emergency not found');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => { fetchEmergency(); }, [fetchEmergency]);

  
  useEffect(() => {
    if (!socket) return;
    socket.emit('join_emergency', id);

    const handleStatusUpdate = ({ id: updId, status, emergency: updated }) => {
      if (String(updId) === String(id)) {
        setEmergency((prev) => prev ? { ...prev, status, ...(updated || {}) } : prev);
      }
    };

    const handleAssigned = ({ emergency_id, emergency: updated }) => {
      if (String(emergency_id) === String(id) && updated) {
        setEmergency(updated);
      }
    };

    const handleDeleted = ({ id: deletedId }) => {
      if (String(deletedId) === String(id)) {
        toast('This emergency was deleted');
        navigate(-1);
      }
    };

    socket.on('emergency_status_updated', handleStatusUpdate);
    socket.on('responder_assigned', handleAssigned);
    socket.on('emergency_deleted', handleDeleted);

    return () => {
      socket.emit('leave_emergency', id);
      socket.off('emergency_status_updated', handleStatusUpdate);
      socket.off('responder_assigned', handleAssigned);
      socket.off('emergency_deleted', handleDeleted);
    };
  }, [socket, id, navigate]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this emergency report?')) return;
    setDeleting(true);
    try {
      await api.delete(`/emergencies/${id}`);
      toast.success('Emergency deleted');
      if (user?.role === 'admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      await api.put(`/emergencies/${id}/status`, { status: newStatus });
      setEmergency((p) => ({ ...p, status: newStatus }));
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (!emergency) return null;

  
  const canDelete =
    user?.role === 'admin' ||
    (user?.role === 'citizen' && emergency.reported_by === user?.id);

  const isAssignedResponder =
    user?.role === 'responder' &&
    emergency.assignedResponders?.some((r) => r.id === user?.id);

  const canUpdateStatus = user?.role === 'admin' || isAssignedResponder;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft size={16} /> Back
      </button>

    
      <div className="card">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="text-4xl">{TYPE_ICONS[emergency.type] || '🆘'}</div>
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <TypeBadge type={emergency.type} />
                <PriorityBadge priority={emergency.priority} />
                <StatusBadge status={emergency.status} />
              </div>
              <h1 className="text-xl font-bold text-gray-900 capitalize">
                {emergency.type} Emergency
              </h1>
              <p className="text-gray-500 text-sm">Report #{emergency.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchEmergency} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg" title="Refresh">
              <RefreshCw size={16} />
            </button>
            {canDelete && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="btn-danger text-xs"
              >
                <Trash2 size={14} />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            )}
          </div>
        </div>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Details</h2>

          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Description</p>
            <p className="text-gray-700 text-sm leading-relaxed">{emergency.description}</p>
          </div>

          <div className="flex items-start gap-2 text-sm text-gray-600">
            <MapPin size={15} className="text-gray-400 mt-0.5 flex-shrink-0" />
            <span>{emergency.location}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock size={15} className="text-gray-400" />
            <span>Reported {timeAgo(emergency.created_at)}</span>
          </div>

          {emergency.resolved_at && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 size={15} />
              <span>Resolved {timeAgo(emergency.resolved_at)}</span>
            </div>
          )}

          {emergency.reporter && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User size={15} className="text-gray-400" />
              <span>Reported by <strong>{emergency.reporter.name}</strong></span>
              {emergency.reporter.phone && (
                <span className="text-gray-400">· {emergency.reporter.phone}</span>
              )}
            </div>
          )}
        </div>

        
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">
            Assigned Responders ({emergency.assignedResponders?.length || 0})
          </h2>

          {!emergency.assignedResponders || emergency.assignedResponders.length === 0 ? (
            <div className="text-center py-6">
              <AlertTriangle size={32} className="text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No responders assigned yet</p>
              {user?.role === 'admin' && (
                <Link to="/admin" className="text-blue-600 text-sm hover:underline mt-2 inline-block">
                  Assign from Admin Dashboard →
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {emergency.assignedResponders.map((r) => (
                <div key={r.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-sm">
                    {r.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900">{r.name}</div>
                    <div className="text-xs text-gray-500 capitalize">{r.specialization || 'General'}</div>
                  </div>
                  <span className={`badge text-xs ${r.is_available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {r.is_available ? 'Available' : 'Busy'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      
      {canUpdateStatus && emergency.status !== 'resolved' && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Update Status</h2>
          <div className="flex gap-3 flex-wrap">
            {emergency.status === 'pending' && (
              <button
                onClick={() => handleStatusUpdate('assigned')}
                disabled={updating}
                className="btn-primary"
              >
                Mark as Assigned
              </button>
            )}
            {(emergency.status === 'pending' || emergency.status === 'assigned') && (
              <button
                onClick={() => handleStatusUpdate('resolved')}
                disabled={updating}
                className="btn-success"
              >
                <CheckCircle2 size={16} /> Mark as Resolved
              </button>
            )}
          </div>
        </div>
      )}

      
      {emergency.status === 'resolved' && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
          <div>
            <p className="font-semibold text-green-800">Emergency Resolved</p>
            <p className="text-green-600 text-sm">This emergency has been successfully resolved.</p>
          </div>
        </div>
      )}
    </div>
  );
}
