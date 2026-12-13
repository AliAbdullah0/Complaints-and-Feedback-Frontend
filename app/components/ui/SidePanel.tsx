'use client';

import { ReactNode, useState } from 'react';

interface SidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function SidePanel({ isOpen, onClose, title, children }: SidePanelProps) {
  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 bottom-0 w-[480px] bg-[#16171A] border-l border-[#282A2F] z-50 flex flex-col h-full shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#282A2F]">
          <h2 className="text-[16px] font-semibold text-[#E6E7E9]">{title}</h2>
          <button
            onClick={onClose}
            className="text-[#9497A0] hover:text-[#E6E7E9] transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </>
  );
}
