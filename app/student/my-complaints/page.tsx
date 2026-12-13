'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth';
import { complaintsApi } from '../../lib/api';
import { Table } from '../../components/ui/Table';
import { StatusLabel } from '../../components/ui/StatusLabel';
import AppShell from '../../components/AppShell';
import PageLoading from '../../components/PageLoading';

interface Complaint {
  id: number;
  reference_number: string;
  subject: string;
  description?: string;
  type: string;
  status: string;
  created_at: string;
  is_overdue: boolean;
}

export default function MyComplaintsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      try {
        const data = searchQuery
          ? await complaintsApi.my(`search=${encodeURIComponent(searchQuery)}`)
          : await complaintsApi.my();
        if (active) {
          setComplaints(data.complaints || []);
        }
      } catch (error) {
        console.error('Error fetching complaints:', error);
      } finally {
        if (active) {
          setLoadingComplaints(false);
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [user, searchQuery]);

  const handleComplaintClick = (row: { id: number }) => {
    router.push(`/complaints/${row.id}`);
  };

  const filteredComplaints = complaints.filter((complaint) => {
    if (statusFilter === 'All') return true;
    return complaint.status === statusFilter;
  });

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return null;
  }

  return (
    <AppShell mobileTitle="My complaints">
      <main>
        <header>
          <div>
            <h1>Complaints</h1>
            <p>Click on a row to view details</p>
          </div>
          <button className="p" onClick={() => router.push('/student/submit')}>New complaint</button>
        </header>

        <div id="skeleton" className="body" aria-label="Loading" style={{ display: loadingComplaints ? 'grid' : 'none' }}>
          <div className="sk" style={{ height: '70px' }}></div>
          <div className="sk"></div>
          <div className="sk"></div>
          <div className="sk"></div>
          <div className="sk"></div>
        </div>

        <div id="complaints" className="view body" style={{ display: loadingComplaints ? 'none' : 'grid' }}>
          <div className="tools">
            <button className={`f ${statusFilter === 'All' ? 'on' : ''}`} onClick={() => setStatusFilter('All')}>All</button>
            <button className={`f ${statusFilter === 'Submitted' ? 'on' : ''}`} onClick={() => setStatusFilter('Submitted')}>Submitted</button>
            <button className={`f ${statusFilter === 'In Progress' ? 'on' : ''}`} onClick={() => setStatusFilter('In Progress')}>In progress</button>
            <button className={`f ${statusFilter === 'Resolved' ? 'on' : ''}`} onClick={() => setStatusFilter('Resolved')}>Resolved</button>
            <input
              type="search"
              id="q"
              placeholder="Search complaints"
              aria-label="Search complaints"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="box" id="list">
            <Table
              columns={[
                { key: 'reference_number', header: 'Reference' },
                { key: 'subject', header: 'Subject' },
                { key: 'type', header: 'Type' },
                { key: 'status', header: 'Status' },
                { key: 'created_at', header: 'Created' },
              ]}
              data={filteredComplaints.map((complaint) => ({
                id: complaint.id,
                reference_number: complaint.reference_number,
                subject: complaint.subject,
                type: complaint.type,
                status: <StatusLabel status={complaint.is_overdue ? 'Overdue' : complaint.status} />,
                created_at: new Date(complaint.created_at).toLocaleDateString(),
              }))}
              onRowClick={handleComplaintClick}
              emptyMessage="No complaints found"
            />
          </div>
        </div>
      </main>
    </AppShell>
  );
}
