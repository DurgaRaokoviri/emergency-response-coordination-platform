import React, { useState, useEffect, useCallback } from 'react';
import { Activity, CheckCircle2, Clock, ToggleLeft, ToggleRight, RefreshCw, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import EmergencyCard from '../components/EmergencyCard.jsx';
import StatsCard from '../components/StatsCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

export default function ResponderDashboard() {
  const { user, updateUser } = useAuth();
  const { socket } = useSocket();

  
  const [allEmergencies, setAllEmergencies] = useState([]);
  const [myAssigned, setMyAssigned] = useState([]); 
  const [activeTab, setActiveTab] = useState('all');    
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      
      const [allRes, mineRes] = await Promise.all([
        api.get('/emergencies'),
        api.get('/responders/my-emergencies'),
      ]);
      setAllEmergencies(allRes.data.data || []);
      setMyAssigned(mineRes.data.data || []);
    } catch (err) {
      toast.error('Failed to load emergencies');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  
  useEffect(() => {
    if (!socket) return;

    const handleNew = (emergency) => {
      setAllEmergencies((prev) => {
        if (prev.find((e) => e.id === emergency.id)) return prev;
        return [emergency, ...prev];
      });
      toast('🚨 New emergency reported!', { icon: '🚨' });
    };

    const handleAssigned = ({ emergency_id, responder_id, emergency }) => {
    
      if (responder_id === user?.id) {
        setMyAssigned((prev) => {
          if (prev.find((e) => e.id === emergency_id)) return prev;
          return [emergency, ...prev];
        });
        toast.success('You have been assigned to an emergency!');
      }
      
      if (emergency) {
        setAllEmergencies((prev) =>
          prev.map((e) => (e.id === emergency_id ? emergency : e))
        );
      }
    };

    const handleStatusUpdate = ({ id, status, emergency }) => {
      setAllEmergencies((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status, ...(emergency || {}) } : e))
      );
      setMyAssigned((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status, ...(emergency || {}) } : e))
      );
    };

    const handleDeleted = ({ id }) => {
      setAllEmergencies((prev) => prev.filter((e) => e.id !== id));
      setMyAssigned((prev) => prev.filter((e) => e.id !== id));
    };

    socket.on('new_emergency', handleNew);
    socket.on('responder_assigned', handleAssigned);
    socket.on('emergency_status_updated', handleStatusUpdate);
    socket.on('emergency_deleted', handleDeleted);

    return () => {
      socket.off('new_emergency', handleNew);
      socket.off('responder_assigned', handleAssigned);
      socket.off('emergency_status_updated', handleStatusUpdate);
      socket.off('emergency_deleted', handleDeleted);
    };
  }, [socket, user?.id]);

  const handleStatusUpdate = async (emergencyId, newStatus) => {
    try {
      await api.put(`/emergencies/${emergencyId}/status`, { status: newStatus });
      setAllEmergencies((prev) =>
        prev.map((e) => (e.id === emergencyId ? { ...e, status: newStatus } : e))
      );
      setMyAssigned((prev) =>
        prev.map((e) => (e.id === emergencyId ? { ...e, status: newStatus } : e))
      );
      toast.success(`Emergency marked as ${newStatus}`);
      
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const toggleAvailability = async () => {
    try {
      setToggling(true);
      const newVal = !user.is_available;
      await api.put('/responders/availability', { is_available: newVal });
      updateUser({ is_available: newVal });
      toast.success(`You are now ${newVal ? 'available' : 'off duty'}`);
    } catch {
      toast.error('Failed to update availability');
    } finally {
      setToggling(false);
    }
  };

  const displayList = activeTab === 'mine' ? myAssigned : allEmergencies;
  const activeCount = allEmergencies.filter((e) => e.status === 'pending').length;
  const myActiveCount = myAssigned.filter((e) => e.status !== 'resolved').length;
  const myResolvedCount = myAssigned.filter((e) => e.status === 'resolved').length;

  return (
    <div className="space-y-6">
      
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Responder Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1 capitalize">
            {user?.specialization ? `${user.specialization} Responder` : 'General Responder'} · {user?.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAll} className="btn-secondary" disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={toggleAvailability}
            disabled={toggling}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              user?.is_available
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {user?.is_available ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
            {user?.is_available ? 'Available' : 'Off Duty'}
          </button>
        </div>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Pending Alerts" value={activeCount} icon={Clock} color="yellow" subtitle="System-wide pending" />
        <StatsCard title="My Active" value={myActiveCount} icon={Activity} color="blue" subtitle="Assigned to you" />
        <StatsCard title="My Resolved" value={myResolvedCount} icon={CheckCircle2} color="green" subtitle="Completed by you" />
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'all'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          All Emergencies
          <span className="ml-1.5 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
            {allEmergencies.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('mine')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'mine'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          My Assignments
          <span className="ml-1.5 text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">
            {myAssigned.length}
          </span>
        </button>
      </div>

     
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
        </div>
      ) : displayList.length === 0 ? (
        <div className="card text-center py-12">
          <CheckCircle2 size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">
            {activeTab === 'mine' ? 'No assignments yet' : 'No emergencies found'}
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {activeTab === 'mine'
              ? 'When an admin assigns you to an emergency, it will appear here.'
              : 'All clear — no pending emergencies in the system.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayList.map((emergency) => {
            const isAssignedToMe = myAssigned.some((e) => e.id === emergency.id);
            return (
              <EmergencyCard
                key={emergency.id}
                emergency={emergency}
                showActions={isAssignedToMe && emergency.status !== 'resolved'}
                onStatusUpdate={handleStatusUpdate}
                isAssignedToMe={isAssignedToMe}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
