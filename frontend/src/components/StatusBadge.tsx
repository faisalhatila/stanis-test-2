import React from 'react';

type OrderStatus = 'new' | 'assigned' | 'in_progress' | 'completed' | 'rejected';

interface StatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

const StatusBadge = ({ status, className = '' }: StatusBadgeProps) => {
  const getStatusStyles = (status: OrderStatus): string => {
    const baseStyles = 'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide';
    
    switch (status) {
      case 'new':
        return `${baseStyles} bg-gray-100 text-gray-700 border border-gray-200`;
      case 'assigned':
        return `${baseStyles} bg-yellow-100 text-yellow-800 border border-yellow-200`;
      case 'in_progress':
        return `${baseStyles} bg-blue-100 text-blue-800 border border-blue-200`;
      case 'completed':
        return `${baseStyles} bg-green-100 text-green-800 border border-green-200`;
      case 'rejected':
        return `${baseStyles} bg-red-100 text-red-800 border border-red-200`;
      default:
        return `${baseStyles} bg-gray-100 text-gray-700 border border-gray-200`;
    }
  };

  const getStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'new':
        return 'New';
      case 'assigned':
        return 'Assigned';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  return (
    <span className={`${getStatusStyles(status)} ${className}`}>
      {getStatusLabel(status)}
    </span>
  );
};

export default StatusBadge;
