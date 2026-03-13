import React from 'react';

// Redesigned rigid Badges
export const Badge = ({ status, children }) => {
  let badgeClass = 'badge ';
  
  // Map our common statuses
  let normalizedStatus = status ? status.toLowerCase() : 'info';
  
  if (normalizedStatus.includes('success') || normalizedStatus === 'approved') badgeClass += 'badge-success';
  else if (normalizedStatus.includes('warning') || normalizedStatus === 'flagged') badgeClass += 'badge-warning';
  else if (normalizedStatus.includes('error') || normalizedStatus === 'blocked') badgeClass += 'badge-error';
  else badgeClass += 'badge-info';

  return (
    <span className={badgeClass}>
      {children}
    </span>
  );
};
