import React from 'react';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  assigned: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800',
};

const PRIORITY_STYLES = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-orange-100 text-orange-700',
  high: 'bg-red-100 text-red-700',
};

const TYPE_STYLES = {
  fire: 'bg-red-100 text-red-700',
  medical: 'bg-green-100 text-green-700',
  police: 'bg-blue-100 text-blue-700',
  disaster: 'bg-yellow-100 text-yellow-700',
  other: 'bg-gray-100 text-gray-700',
};

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge ${PRIORITY_STYLES[priority] || 'bg-gray-100 text-gray-700'}`}>
      {priority}
    </span>
  );
}

export function TypeBadge({ type }) {
  return (
    <span className={`badge ${TYPE_STYLES[type] || 'bg-gray-100 text-gray-700'} capitalize`}>
      {type}
    </span>
  );
}
