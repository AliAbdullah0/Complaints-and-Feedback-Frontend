'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../components/AppShell';
import Dashboard from '../components/Dashboard';
import { useAuth } from '../lib/auth';
import PageLoading from '../components/PageLoading';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  console.log(user);
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return null;
  }

  return (
    <AppShell mobileTitle="Dashboard">
      <main>
        <header>
          <div>
            <h1>Dashboard</h1>
            <p>All departments</p>
          </div>
          <div className="tools">
            <input
              type="text"
              placeholder="Search complaints, users, analytics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '8px 16px',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
                borderRadius: '20px',
                color: 'var(--text)',
                fontSize: '13px',
                width: '300px',
              }}
            />
            <button className="p" onClick={() => router.push('/student/submit')}>New complaint</button>
          </div>
        </header>
        <div className="body">
          <Dashboard />
        </div>
      </main>
    </AppShell>
  );
}
