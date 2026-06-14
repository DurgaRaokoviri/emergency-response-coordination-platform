import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, User, ChevronRight, CheckCircle2, Zap } from 'lucide-react';
import { StatusBadge, PriorityBadge, TypeBadge } from './StatusBadge.jsx';

const TYPE_ICONS = { fire: '🔥', medical: '🚑', police: '🚔', disaster: '⚠️', other: '🆘' };

function timeAgo(date) {
  if (!date) return 'unknown';
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export default function EmergencyCard({ emergency, showActions, onStatusUpdate, isAssignedToMe }) {
  const { id, type, description, location, priority, status, reporter, created_at, assignedResponders } = emergency;

  return (
    <div className={`card hover:shadow-md transition-shadow ${isAssignedToMe ? 'border-l-4 border-l-blue-500' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="text-2xl flex-shrink-0 mt-0.5">{TYPE_ICONS[type] || '🆘'}</div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-2">
              <TypeBadge type={type} />
              <PriorityBadge priority={priority} />
              <StatusBadge status={status} />
              {isAssignedToMe && (
                <span className="badge bg-blue-100 text-blue-700">My Assignment</span>
              )}
            </div>

           
            <p className="text-sm text-gray-700 line-clamp-2 mb-2 leading-relaxed">{description}</p>

            
            <div className="flex flex-wrap gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <MapPin size={11} className="flex-shrink-0" /> {location}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={11} /> {timeAgo(created_at)}
              </span>
              {reporter && (
                <span className="flex items-center gap-1">
                  <User size={11} /> {reporter.name}
                </span>
              )}
            </div>

            
            {assignedResponders?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {assignedResponders.map((r) => (
                  <span key={r.id} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
                    {r.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        
        <Link
          to={`/emergency/${id}`}
          className="flex-shrink-0 p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          title="View details"
        >
          <ChevronRight size={18} />
        </Link>
      </div>

      
      {showActions && onStatusUpdate && status !== 'resolved' && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          {status === 'pending' && (
            <button
              onClick={() => onStatusUpdate(id, 'assigned')}
              className="btn-primary text-xs"
            >
              <Zap size={13} /> Mark Assigned
            </button>
          )}
          {status === 'assigned' && (
            <button
              onClick={() => onStatusUpdate(id, 'resolved')}
              className="btn-success text-xs"
            >
              <CheckCircle2 size={13} /> Mark Resolved
            </button>
          )}
        </div>
      )}
    </div>
  );
}
