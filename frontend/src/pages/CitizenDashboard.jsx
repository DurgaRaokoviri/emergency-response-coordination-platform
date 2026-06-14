import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, AlertTriangle, CheckCircle2, Clock, RefreshCw, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import EmergencyCard from '../components/EmergencyCard.jsx';
import StatsCard from '../components/StatsCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchEmergencies = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const { data } = await api.get(`/emergencies${params}`);
      setEmergencies(data.data || []);
    } catch (err) {
      toast.error('Failed to load emergencies');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchEmergencies();
  }, [fetchEmergencies]);

  
  useEffect(() => {
    if (!socket) return;

    const handleNew = (emergency) => {
      
      const belongsToMe =
        emergency.reported_by === user?.id ||
        emergency.reporter?.id === user?.id;
      if (belongsToMe) {
        setEmergencies((prev) => {
          
          if (prev.find((e) => e.id === emergency.id)) return prev;
          return [emergency, ...prev];
        });
        toast.success('Emergency reported successfully!');
      }
    };

    const handleStatusUpdate = ({ id, status, emergency }) => {
      setEmergencies((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status, ...(emergency || {}) } : e))
      );
    };

    const handleDeleted = ({ id }) => {
      setEmergencies((prev) => prev.filter((e) => e.id !== id));
    };

    socket.on('new_emergency', handleNew);
    socket.on('emergency_status_updated', handleStatusUpdate);
    socket.on('emergency_deleted', handleDeleted);

    return () => {
      socket.off('new_emergency', handleNew);
      socket.off('emergency_status_updated', handleStatusUpdate);
      socket.off('emergency_deleted', handleDeleted);
    };
  }, [socket, user?.id]);

  const stats = {
    total: emergencies.length,
    pending: emergencies.filter((e) => e.status === 'pending').length,
    assigned: emergencies.filter((e) => e.status === 'assigned').length,
    resolved: emergencies.filter((e) => e.status === 'resolved').length,
  };

  const filtered = filter === 'all' ? emergencies : emergencies.filter((e) => e.status === filter);

  return (
    <div className="space-y-6">
      
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Emergencies</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchEmergencies}
            className="btn-secondary"
            title="Refresh"
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <Link to="/emergency/new" className="btn-primary">
            <PlusCircle size={18} /> Report Emergency
          </Link>
        </div>
      </div>

      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total" value={stats.total} icon={Activity} color="blue" />
        <StatsCard title="Pending" value={stats.pending} icon={Clock} color="yellow" />
        <StatsCard title="Assigned" value={stats.assigned} icon={AlertTriangle} color="purple" />
        <StatsCard title="Resolved" value={stats.resolved} icon={CheckCircle2} color="green" />
      </div>

      
      <div className="flex gap-1 border-b border-gray-200">
        {['all', 'pending', 'assigned', 'resolved'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${
              filter === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
            {tab !== 'all' && (
              <span className="ml-1.5 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                {emergencies.filter((e) => e.status === tab).length}
              </span>
            )}
          </button>
        ))}
      </div>

      
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <AlertTriangle size={40} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-gray-500 font-medium">
            {filter !== 'all' ? `No ${filter} emergencies` : 'No emergencies yet'}
          </h3>
          <p className="text-gray-400 text-sm mt-1">
            {filter === 'all'
              ? 'Use the button above to report an emergency.'
              : `Switch to "all" to see all your reports.`}
          </p>
          {filter === 'all' && (
            <Link to="/emergency/new" className="btn-primary mt-5 inline-flex">
              <PlusCircle size={16} /> Report Emergency
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((emergency) => (
            <EmergencyCard key={emergency.id} emergency={emergency} />
          ))}
        </div>
      )}
    </div>
  );
}
