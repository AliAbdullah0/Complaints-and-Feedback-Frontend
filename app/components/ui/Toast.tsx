'use client';

import { ReactNode, useState, useEffect, useRef } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  duration?: number;
}

export function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>>([]);

  const toast = ({ message, type = 'info', duration = 3000 }: ToastProps) => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  };

  return { toast, toasts };
}

export function Toast({ toasts }: { toasts: Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }> }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded-[6px] border border-[#282A2F] text-sm ${
            toast.type === 'success' ? 'bg-[#7FAF8A]/10 border-[#7FAF8A]/30 text-[#7FAF8A]' :
            toast.type === 'error' ? 'bg-[#D9776F]/10 border-[#D9776F]/30 text-[#D9776F]' :
            'bg-[#16171A] text-[#E6E7E9]'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
