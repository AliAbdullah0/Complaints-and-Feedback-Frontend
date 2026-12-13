'use client';

import { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <p className="text-[16px] font-medium text-[#E6E7E9] mb-2">{title}</p>
      {description && <p className="text-sm text-[#9497A0] mb-4">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
