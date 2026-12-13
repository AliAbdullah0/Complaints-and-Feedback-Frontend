'use client';

import { useState } from 'react';
import { useAuth } from '../lib/auth';

export default function TopNavbar() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const getInitials = (name?: string, email?: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (email) {
      return email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
    const sidebar = document.querySelector('aside');
    sidebar?.classList.toggle('open');
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-[#16171A] border-b border-[#282A2F] flex items-center px-4 z-50">
      <button
        onClick={toggleSidebar}
        className="mr-4 text-[#9497A0] hover:text-[#E6E7E9] transition-colors lg:hidden"
        aria-label="Toggle menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="flex-1">
        <h1 className="text-[14px] font-medium text-[#E6E7E9] capitalize">
          {user?.role === 'admin' ? 'Admin' : user?.role === 'staff' ? 'Staff' : 'Student'} Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="w-8 h-8 rounded-full bg-[#1D1F23] border border-[#282A2F] flex items-center justify-center text-[12px] font-medium text-[#E6E7E9]">
          {getInitials(user?.name, user?.email)}
        </div>
        <button onClick={handleLogout} className="text-sm text-[#9497A0] hover:text-[#E6E7E9] transition-colors hidden sm:block">
          Sign out
        </button>
      </div>
    </header>
  );
}
