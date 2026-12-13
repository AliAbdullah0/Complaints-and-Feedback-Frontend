'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth';
import { ResolveMark } from './ResolveLogo';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
  mobileTitle?: string;
}

export default function AppShell({ children, mobileTitle }: AppShellProps) {
  const { user, logout } = useAuth();
  console.log("user:", user);
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsedState] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'staff';

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const isMobile = window.matchMedia('(max-width: 800px)').matches;
        if (localStorage.getItem('sb-collapsed') === '1' && !isMobile) {
          setCollapsedState(true);
        }
      } catch {
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const setCollapsed = (next: boolean) => {
    setCollapsedState(next);
    try {
      localStorage.setItem('sb-collapsed', next ? '1' : '0');
    } catch {
    }
  };

  const handleToggleClick = () => {
    if (window.matchMedia('(max-width: 800px)').matches) {
      setDrawerOpen(false);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const handleSignOut = () => {
    setDrawerOpen(false);
    logout();
    router.push('/');
  };

  const navItems = isAdmin
    ? [
        {
          href: '/dashboard',
          label: 'Dashboard',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
          ),
        },
        {
          href: '/staff/complaints',
          label: 'Complaints',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          ),
        },
        {
          href: '/agent',
          label: 'AI Agent',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3l2 5.5L19.5 10.5 14 12.5 12 18l-2-5.5L4.5 10.5 10 8.5z" />
              <path d="M19 3v4M17 5h4" />
            </svg>
          ),
        },
        {
          href: '/admin/analytics',
          label: 'Analytics',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 20V11M12 20V4M18 20v-6" />
            </svg>
          ),
        },
      ]
    : isStaff
    ? [
        {
          href: '/dashboard',
          label: 'Dashboard',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
          ),
        },
        {
          href: '/staff/complaints',
          label: 'Complaints',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          ),
        },
        {
          href: '/agent',
          label: 'AI Agent',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3l2 5.5L19.5 10.5 14 12.5 12 18l-2-5.5L4.5 10.5 10 8.5z" />
              <path d="M19 3v4M17 5h4" />
            </svg>
          ),
        },
      ]
    : [
        {
          href: '/dashboard',
          label: 'Dashboard',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
          ),
        },
        {
          href: '/student/my-complaints',
          label: 'My complaints',
          icon: (
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          ),
        },
      ];

  const activeItem = navItems.find((item) => item.href === pathname);
  const resolvedMobileTitle =
    mobileTitle ?? (pathname === '/student/submit' ? 'New complaint' : activeItem?.label ?? 'Resolve');

  return (
    <div className={styles.shell}>
      <aside
        className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${drawerOpen ? styles.open : ''}`}
        aria-label="Main navigation"
      >
        <div className={styles.sbHead}>
          <Link className={styles.brand} href="/dashboard" aria-label="Resolve home" onClick={() => setDrawerOpen(false)}>
            <ResolveMark size={30} />
            <span className={`${styles.brandName} ${styles.label}`}>Resolve</span>
          </Link>

          <button
            className={styles.iconBtn}
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={handleToggleClick}
          >
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M9 3v18" />
            </svg>
          </button>
        </div>

        <Link
          className={styles.cta}
          href="/student/submit"
          data-tip="New complaint"
          onClick={() => setDrawerOpen(false)}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className={styles.label}>New complaint</span>
        </Link>

        <nav className={styles.nav}>
          <div className={`${styles.navTitle} ${styles.label}`}>Menu</div>
          <ul className={styles.navList}>
            {navItems.map((item) => {
              const isCurrent = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    className={styles.navLink}
                    href={item.href}
                    data-tip={item.label}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {item.icon}
                    <span className={styles.label}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.sbFoot}>
          <button
            className={styles.signout}
            type="button"
            data-tip="Sign out"
            onClick={handleSignOut}
          >
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            <span className={styles.label}>Sign out</span>
          </button>
        </div>
      </aside>

      <div
        className={`${styles.scrim} ${drawerOpen ? styles.show : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <div className={styles.mainWrap}>
        <div className={styles.mobileBar}>
          <button
            className={styles.menuBtn}
            type="button"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
          >
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span className={styles.mobileTitle}>{resolvedMobileTitle}</span>
        </div>
        {children}
      </div>
    </div>
  );
}
