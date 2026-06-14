import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle2, Clock, UserCheck,
  RefreshCw, PlusCircle, Zap, Users, Activity,
  ChevronRight, X
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import StatsCard from '../components/StatsCard.jsx';
import { StatusBadge, PriorityBadge, TypeBadge } from '../components/StatusBadge.jsx';
import { useSocket } from '../context/SocketContext.jsx';


function AssignModal({ emergency, responders, onClose, onAssign }) {
  const [selectedId, setSelectedId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const available   = responders.filter((r) => r.is_available);
  const unavailable = responders.filter((r) => !r.is_available);

  const handleAssign = async () => {
    if (!selectedId) { toast.error('Please select a responder'); return; }
    setLoading(true);
    try {
      await onAssign(emergency.id, parseInt(selectedId), notes);
      onClose();
    } catch {
      
    } finally {
      setLoading(false);
    }
  };

  const TYPE_ICONS = { fire:'🔥', medical:'🚑', police:'🚔', disaster:'⚠️', other:'🆘' };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">

        
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Assign Responder</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          
          <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
            <div className="text-2xl">{TYPE_ICONS[emergency.type] || '🆘'}</div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap gap-1.5 mb-1">
                <TypeBadge type={emergency.type} />
                <PriorityBadge priority={emergency.priority} />
                <StatusBadge status={emergency.status} />
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{emergency.description}</p>
              <p className="text-xs text-gray-400 mt-1">📍 {emergency.location}</p>
            </div>
          </div>

          
          <div>
            <label className="label">
              Select Responder *
              <span className="ml-2 text-xs font-normal text-gray-400">
                ({available.length} available, {unavailable.length} off duty)
              </span>
            </label>

            {responders.length === 0 ? (
              <div className="text-center py-6 bg-red-50 rounded-lg border border-red-200">
                <p className="text-red-600 text-sm font-medium">No responders registered yet</p>
                <p className="text-red-400 text-xs mt-1">Ask someone to register as a Responder first</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                
                {available.map((r) => (
                  <label
                    key={r.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedId === String(r.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="responder"
                      value={r.id}
                      checked={selectedId === String(r.id)}
                      onChange={() => setSelectedId(String(r.id))}
                      className="text-blue-600"
                    />
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-sm flex-shrink-0">
                      {r.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900">{r.name}</div>
                      <div className="text-xs text-gray-500 capitalize">{r.specialization || 'General'} · {r.phone || 'No phone'}</div>
                    </div>
                    <span className="badge bg-green-100 text-green-700 text-xs">✅ Available</span>
                  </label>
                ))}

                
                {unavailable.map((r) => (
                  <label
                    key={r.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all opacity-70 ${
                      selectedId === String(r.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="responder"
                      value={r.id}
                      checked={selectedId === String(r.id)}
                      onChange={() => setSelectedId(String(r.id))}
                      className="text-blue-600"
                    />
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold text-sm flex-shrink-0">
                      {r.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-700">{r.name}</div>
                      <div className="text-xs text-gray-400 capitalize">{r.specialization || 'General'} · {r.phone || 'No phone'}</div>
                    </div>
                    <span className="badge bg-gray-100 text-gray-500 text-xs">❌ Off Duty</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          
          <div>
            <label className="label">Notes (optional)</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input"
              placeholder="e.g. Bring oxygen equipment..."
            />
          </div>
        </div>

        
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={loading || !selectedId || responders.length === 0}
            className="btn-primary flex-1"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Assigning...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserCheck size={16} /> Assign Responder
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}


const TYPE_ICONS = { fire:'🔥', medical:'🚑', police:'🚔', disaster:'⚠️', other:'🆘' };

function EmergencyRow({ emergency, onAssign, onStatusUpdate }) {
  return (
    <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:shadow-sm transition-shadow">
      <div className="text-2xl flex-shrink-0 mt-0.5">{TYPE_ICONS[emergency.type] || '🆘'}</div>

      <div className="flex-1 min-w-0">
        
        <div className="flex flex-wrap gap-1.5 mb-1.5">
          <TypeBadge type={emergency.type} />
          <PriorityBadge priority={emergency.priority} />
          <StatusBadge status={emergency.status} />
        </div>
        
        <p className="text-sm text-gray-700 line-clamp-1 mb-1">{emergency.description}</p>
        
        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
          <span>📍 {emergency.location}</span>
          <span>👤 {emergency.reporter?.name || '—'}</span>
          {emergency.assignedResponders?.length > 0 && (
            <span className="text-green-600">
              🚒 {emergency.assignedResponders.map((r) => r.name).join(', ')}
            </span>
          )}
        </div>
      </div>

      
      <div className="flex flex-col gap-2 flex-shrink-0">
        
        {emergency.status !== 'resolved' && (
          <button
            onClick={() => onAssign(emergency)}
            className="btn-primary text-xs whitespace-nowrap"
          >
            <UserCheck size={13} />
            {emergency.assignedResponders?.length > 0 ? 'Add Responder' : 'Assign'}
          </button>
        )}

        
        {emergency.status === 'pending' && (
          <button
            onClick={() => onStatusUpdate(emergency.id, 'assigned')}
            className="btn-secondary text-xs whitespace-nowrap"
          >
            Mark Assigned
          </button>
        )}
        {emergency.status === 'assigned' && (
          <button
            onClick={() => onStatusUpdate(emergency.id, 'resolved')}
            className="btn-success text-xs whitespace-nowrap"
          >
            Mark Resolved
          </button>
        )}

        
        <Link
          to={`/emergency/${emergency.id}`}
          className="flex items-center justify-center gap-1 text-xs text-gray-400 hover:text-blue-600 py-1"
        >
          View <ChevronRight size={13} />
        </Link>
      </div>
    </div>
  );
}


export default function AdminDashboard() {
  const { socket } = useSocket();
  const [stats, setStats] = useState(null);
  const [emergencies, setEmergencies] = useState([]);
  const [responders, setResponders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('emergencies'); // default to emergencies tab
  const [assignModal, setAssignModal] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, emerRes, respRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/emergencies'),
        api.get('/responders'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.data);
      setEmergencies(emerRes.data.data || []);
      setResponders(respRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  
  useEffect(() => {
    if (!socket) return;

    const handleNew = (e) => {
      setEmergencies((p) => p.find((x) => x.id === e.id) ? p : [e, ...p]);
      toast('🚨 New emergency reported!', { icon: '🚨' });
      
      api.get('/admin/stats').then(({ data }) => setStats(data.data)).catch(() => {});
    };

    const handleStatusUpdate = ({ id, status, emergency }) => {
      setEmergencies((p) =>
        p.map((e) => e.id === id ? { ...e, status, ...(emergency || {}) } : e)
      );
      api.get('/admin/stats').then(({ data }) => setStats(data.data)).catch(() => {});
    };

    const handleAssigned = ({ emergency_id, emergency: updated }) => {
      if (updated) {
        setEmergencies((p) => p.map((e) => e.id === emergency_id ? updated : e));
      }
      api.get('/admin/stats').then(({ data }) => setStats(data.data)).catch(() => {});
    };

    const handleDeleted = ({ id }) => {
      setEmergencies((p) => p.filter((e) => e.id !== id));
      api.get('/admin/stats').then(({ data }) => setStats(data.data)).catch(() => {});
    };

    socket.on('new_emergency', handleNew);
    socket.on('emergency_status_updated', handleStatusUpdate);
    socket.on('responder_assigned', handleAssigned);
    socket.on('emergency_deleted', handleDeleted);

    return () => {
      socket.off('new_emergency', handleNew);
      socket.off('emergency_status_updated', handleStatusUpdate);
      socket.off('responder_assigned', handleAssigned);
      socket.off('emergency_deleted', handleDeleted);
    };
  }, [socket]);

  const handleAssign = async (emergencyId, responderId, notes = '') => {
    try {
      const { data } = await api.post('/responders/assign', {
        emergency_id: emergencyId,
        responder_id: responderId,
        notes,
      });
      toast.success('Responder assigned successfully!');
      if (data.data) {
        setEmergencies((p) => p.map((e) => e.id === emergencyId ? data.data : e));
      }
      
      api.get('/responders').then(({ data }) => setResponders(data.data || [])).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
      throw err;
    }
  };

  const handleStatusUpdate = async (emergencyId, newStatus) => {
    try {
      await api.put(`/emergencies/${emergencyId}/status`, { status: newStatus });
      setEmergencies((p) =>
        p.map((e) => e.id === emergencyId ? { ...e, status: newStatus } : e)
      );
      toast.success(`Status updated to "${newStatus}"`);
    } catch {
      toast.error('Status update failed');
    }
  };

  const filtered = statusFilter === 'all'
    ? emergencies
    : emergencies.filter((e) => e.status === statusFilter);

  const ov = stats?.overview;

  
  const pendingCount = emergencies.filter((e) => e.status === 'pending').length;

  return (
    <div className="space-y-6">

      
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Manage emergencies, assign responders, monitor system</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAll} className="btn-secondary" disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link to="/emergency/new" className="btn-primary">
            <PlusCircle size={16} /> New Emergency
          </Link>
        </div>
      </div>

      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Emergencies" value={ov?.totalEmergencies} icon={AlertTriangle} color="blue" />
        <StatsCard title="Pending"           value={ov?.pendingEmergencies}  icon={Clock}          color="yellow" />
        <StatsCard title="Assigned"          value={ov?.assignedEmergencies} icon={Zap}            color="purple" />
        <StatsCard title="Resolved"          value={ov?.resolvedEmergencies} icon={CheckCircle2}   color="green" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Total Users"  value={ov?.totalUsers}       icon={Users}     color="blue" />
        <StatsCard title="Responders"   value={ov?.totalResponders}  icon={UserCheck} color="green" />
        <StatsCard title="Citizens"     value={ov?.totalCitizens}    icon={Activity}  color="purple" />
      </div>

     
      {pendingCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-xl px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock size={16} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-yellow-800">
                {pendingCount} pending {pendingCount === 1 ? 'emergency needs' : 'emergencies need'} a responder
              </p>
              <p className="text-yellow-600 text-sm">Go to the Emergencies tab and click "Assign" on each one.</p>
            </div>
          </div>
          <button
            onClick={() => { setActiveTab('emergencies'); setStatusFilter('pending'); }}
            className="btn bg-yellow-500 text-white hover:bg-yellow-600 focus:ring-yellow-400 text-sm whitespace-nowrap flex-shrink-0"
          >
            View Pending
          </button>
        </div>
      )}

      
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'emergencies', label: 'Emergencies', badge: emergencies.length },
          { key: 'overview',    label: 'Analytics',   badge: null },
          { key: 'users',       label: 'Users',        badge: users.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {tab.badge !== null && (
              <span className="ml-1.5 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      
      {activeTab === 'emergencies' && (
        <div className="space-y-4">
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
            <strong>How to assign a responder:</strong> Find a pending emergency below → click the <strong>"Assign"</strong> button → pick a responder → confirm.
          </div>

          
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'assigned', 'resolved'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  statusFilter === s
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s} ({emergencies.filter((e) => s === 'all' || e.status === s).length})
              </button>
            ))}
          </div>

          
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="card text-center py-12">
              <CheckCircle2 size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">No emergencies found for "{statusFilter}"</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((emergency) => (
                <EmergencyRow
                  key={emergency.id}
                  emergency={emergency}
                  onAssign={setAssignModal}
                  onStatusUpdate={handleStatusUpdate}
                />
              ))}
            </div>
          )}
        </div>
      )}

      
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Emergency Types</h3>
            <div className="space-y-3">
              {(stats.typeBreakdown || []).length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No data yet</p>
              ) : (
                stats.typeBreakdown.map((item) => (
                  <div key={item.type} className="flex items-center gap-3">
                    <TypeBadge type={item.type} />
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${ov?.totalEmergencies ? (item.count / ov.totalEmergencies) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-600 w-5 text-right">{item.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">Priority Distribution</h3>
            <div className="space-y-3">
              {(stats.priorityBreakdown || []).length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No data yet</p>
              ) : (
                stats.priorityBreakdown.map((item) => (
                  <div key={item.priority} className="flex items-center gap-3">
                    <PriorityBadge priority={item.priority} />
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          item.priority === 'high' ? 'bg-red-500'
                          : item.priority === 'medium' ? 'bg-orange-400'
                          : 'bg-gray-400'
                        }`}
                        style={{ width: `${ov?.totalEmergencies ? (item.count / ov.totalEmergencies) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-600 w-5 text-right">{item.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          
          <div className="card md:col-span-2">
            <h3 className="font-semibold text-gray-900 mb-4">Emergencies — Last 7 Days</h3>
            {(stats.recentEmergencies || []).length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-6">No recent emergencies</p>
            ) : (
              <div className="flex items-end gap-2 h-28">
                {stats.recentEmergencies.map((day) => {
                  const max = Math.max(...stats.recentEmergencies.map((d) => parseInt(d.count)));
                  const pct = max ? (parseInt(day.count) / max) * 100 : 0;
                  return (
                    <div key={day.date} className="flex flex-col items-center gap-1 flex-1">
                      <span className="text-xs text-gray-500 font-medium">{day.count}</span>
                      <div className="w-full bg-blue-500 rounded-t" style={{ height: `${pct}%`, minHeight: '4px' }} />
                      <span className="text-xs text-gray-400">
                        {new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      
      {activeTab === 'users' && (
        <div className="card overflow-hidden p-0">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">All Users ({users.length})</h3>
            <p className="text-xs text-gray-400 mt-0.5">Registered accounts across all roles</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-5 py-3 text-gray-600 font-medium">Name</th>
                  <th className="text-left px-5 py-3 text-gray-600 font-medium">Email</th>
                  <th className="text-left px-5 py-3 text-gray-600 font-medium">Role</th>
                  <th className="text-left px-5 py-3 text-gray-600 font-medium">Specialization</th>
                  <th className="text-left px-5 py-3 text-gray-600 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-5 py-3 text-gray-500">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className={`badge capitalize ${
                        u.role === 'admin'     ? 'bg-purple-100 text-purple-700'
                        : u.role === 'responder' ? 'bg-green-100 text-green-700'
                        : 'bg-blue-100 text-blue-700'
                      }`}>
                        {u.role === 'admin' ? '🛡️' : u.role === 'responder' ? '🚒' : '🏠'} {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 capitalize">{u.specialization || '—'}</td>
                    <td className="px-5 py-3">
                      {u.role === 'responder' ? (
                        <span className={`badge ${u.is_available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {u.is_available ? '✅ Available' : '❌ Off Duty'}
                        </span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-400">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      
      {assignModal && (
        <AssignModal
          emergency={assignModal}
          responders={responders}
          onClose={() => setAssignModal(null)}
          onAssign={handleAssign}
        />
      )}
    </div>
  );
}
