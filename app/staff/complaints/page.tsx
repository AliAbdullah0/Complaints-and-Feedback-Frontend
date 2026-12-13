'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth';
import { complaintsApi, adminApi } from '../../lib/api';
import { Table } from '../../components/ui/Table';
import { StatusLabel } from '../../components/ui/StatusLabel';
import AppShell from '../../components/AppShell';
import PageLoading from '../../components/PageLoading';

interface StaffComplaint {
  id: number;
  reference_number: string;
  subject: string;
  description?: string;
  type: string;
  status: string;
  created_at: string;
  is_overdue?: boolean;
}

interface DepartmentItem {
  id: number;
  name: string;
}

export default function StaffComplaintsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [complaints, setComplaints] = useState<StaffComplaint[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);

  const fetchDepartments = useCallback(async () => {
    try {
      const data = await adminApi.getDepartments();
      setDepartments(data.departments || []);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  }, []);

  const fetchComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (departmentFilter !== 'all') params.append('department', departmentFilter);
      if (searchQuery) params.append('search', searchQuery);

      const data = await complaintsApi.list(params.toString());
      setComplaints(data.complaints || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoadingComplaints(false);
    }
  }, [statusFilter, departmentFilter, searchQuery]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (!user) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        fetchDepartments();
      }
    });
    return () => {
      active = false;
    };
  }, [user, loading, router, fetchDepartments]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        fetchComplaints();
      }
    });
    return () => {
      active = false;
    };
  }, [user, fetchComplaints]);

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
    <AppShell mobileTitle="Complaints">
      <main>
        <header>
          <div>
            <h1>Complaints</h1>
            <p>Click on a row to view details</p>
          </div>
          <div className="tools">
            <input
              type="text"
              placeholder="Search complaints..."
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
            <button className={`f ${statusFilter === 'Under Review' ? 'on' : ''}`} onClick={() => setStatusFilter('Under Review')}>Under Review</button>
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
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="all">All departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>{dept.name}</option>
              ))}
            </select>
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
