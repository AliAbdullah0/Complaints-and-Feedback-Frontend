'use client';

import Link from 'next/link';
import { useAuth } from '../lib/auth';
import { usePathname } from 'next/navigation';

interface NavItem {
  label: string;
  icon: string;
  href?: string;
  roles?: string[];
  children?: NavItem[];
}

export default function LeftSidebar() {
  const { user } = useAuth();
    const userRole = localStorage.getItem("auth_user")
    console.log("User role:",userRole);
  const pathname = usePathname();
  console.log("Pathname:",pathname)
  const navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'dashboard', href: '/dashboard', roles: ['admin', 'staff', 'student'] },
    {
      label: 'Complaints',
      icon: 'complaints',
      roles: ['admin', 'staff', 'student'],
      children: [
        { label: 'All complaints', icon: '', href: '/staff/complaints', roles: ['admin', 'staff'] },
        { label: 'My complaints', icon: '', href: '/student/my-complaints', roles: ['student'] },
        { label: 'Submit complaint', icon: '', href: '/student/submit', roles: ['student'] },
      ],
    },
    { label: 'Analytics', icon: 'analytics', href: '/admin/analytics', roles: ['admin'] },
  ];

  const getIcon = (iconName: string) => {
    const icons: Record<string, React.ReactElement> = {
      dashboard: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      ),
      complaints: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <line x1="10" y1="9" x2="8" y2="9" />
        </svg>
      ),
      analytics: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      ),
    };
    return icons[iconName] || null;
  };

  const filterNavItems = (items: NavItem[]): NavItem[] => {
    return items
      .filter(item => !item.roles || item.roles.includes(user?.role || ''))
      .map(item => ({
        ...item,
        children: item.children ? filterNavItems(item.children) : undefined
      }));
  };

  const filteredNavItems = filterNavItems(navItems);
  const isActive = (href?: string) => href && pathname === href;

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-[224px] bg-[#16171A] border-r border-[#282A2F] flex flex-col z-40 lg:translate-x-0 -translate-x-full transition-transform duration-150">
      <nav className="flex-1 py-4 overflow-y-auto">
        {filteredNavItems.map((item) => (
          <div key={item.label}>
            {item.href ? (
              <Link href={item.href}>
                <button
                  className={`w-full flex items-center px-4 py-2 text-sm transition-colors ${
                    isActive(item.href)
                      ? 'text-[#E6E7E9] bg-[#1D1F23]'
                      : 'text-[#9497A0] hover:text-[#E6E7E9] hover:bg-[#1D1F23]'
                  }`}
                >
                  <span className="mr-3">{getIcon(item.icon)}</span>
                  <span className="flex-1 text-left">{item.label}</span>
                </button>
              </Link>
            ) : (
              <div>
                <button className="w-full flex items-center px-4 py-2 text-sm text-[#9497A0] hover:text-[#E6E7E9] hover:bg-[#1D1F23] transition-colors">
                  <span className="mr-3">{getIcon(item.icon)}</span>
                  <span className="flex-1 text-left">{item.label}</span>
                </button>
                {item.children && (
                  <div className="pl-11">
                    {item.children.map((child) => (
                      child.href ? (
                        <Link
                          key={child.label}
                          href={child.href}
                          className={`block py-2 text-sm transition-colors ${
                            isActive(child.href) ? 'text-[#E6E7E9]' : 'text-[#9497A0] hover:text-[#E6E7E9]'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ) : null
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
