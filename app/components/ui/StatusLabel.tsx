import { ReactNode } from 'react';

interface StatusLabelProps {
  status: string;
  color?: 'danger' | 'success' | 'warning' | 'accent';
}

export function StatusLabel({ status, color }: StatusLabelProps) {
  const colorMap = {
    danger: 'text-[#D9776F]',
    success: 'text-[#7FAF8A]',
    warning: 'text-[#C9A46A]',
    accent: 'text-[#7C9CCB]',
  };
  
  const getColor = () => {
    if (color) return colorMap[color];
    // Default status colors
    if (status === 'Resolved' || status === 'Submitted') return 'text-[#7FAF8A]';
    if (status === 'Rejected' || status === 'Overdue') return 'text-[#D9776F]';
    if (status === 'In Progress') return 'text-[#C9A46A]';
    return 'text-[#9497A0]';
  };

  return (
    <span className={`text-sm ${getColor()}`}>
      {status}
    </span>
  );
}
