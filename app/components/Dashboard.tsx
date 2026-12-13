'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { analyticsApi, complaintsApi } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Button } from './ui/Button';
import { Table } from './ui/Table';
import { StatusLabel } from './ui/StatusLabel';
import { LoadingState } from './ui/LoadingState';

interface DashboardStats {
  total?: number;
  resolved?: number;
  pending?: number;
  overdue?: number;
}

interface DepartmentCount {
  department_id: number;
  department_name: string;
  count: number;
}

interface CategoryCount {
  category_id: number;
  category_name: string;
  count: number;
}

interface DashboardComplaint {
  id: number;
  reference_number: string;
  subject: string;
  status: string;
  is_overdue?: boolean;
  created_at: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  console.log("user", user?.role)
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [departments, setDepartments] = useState<{ departments?: DepartmentCount[] } | null>(null);
  console.log("departments", departments)
  const [categories, setCategories] = useState<{ categories?: CategoryCount[] } | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<{ complaints?: DashboardComplaint[] } | null>(null);
  const [avgResolutionTime, setAvgResolutionTime] = useState<{ avg_days?: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const isAdminOrStaff = user?.role === 'admin' || user?.role === 'staff';

        if (isAdminOrStaff) {
          const [statsData, deptData, catData, avgData] = await Promise.all([
            analyticsApi.getStats(),
            analyticsApi.getDepartments(),
            analyticsApi.getCategories(),
            analyticsApi.getAvgResolutionTime()
          ]);

          setStats(statsData);
          setDepartments(deptData);
          setCategories(catData);
          setAvgResolutionTime(avgData);
        }

        const complaintsData = isAdminOrStaff
          ? await complaintsApi.list('limit=5')
          : await complaintsApi.my('limit=5');
        setRecentComplaints(complaintsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  if (loading) {
    return <LoadingState />;
  }

  const isAdminOrStaff = user?.role === 'admin' || user?.role === 'staff';

  const getMaxCount = (items: Array<{ count: number }>) => {
    if (!items || items.length === 0) return 1;
    return Math.max(...items.map((item) => item.count || 0));
  };

  return (
    <div className="body">
      {isAdminOrStaff ? (
        <>
          {/* Stats row - Reference style */}
          <div className="box stats">
            <div>
              {stats?.total || 0}
              <span>Total</span>
            </div>
            <div>
              {stats?.resolved || 0}
              <span>Resolved</span>
            </div>
            <div>
              {stats?.pending || 0}
              <span>Pending</span>
            </div>
            <div style={{ color: 'var(--bad)' }}>
              {stats?.overdue || 0}
              <span>Overdue</span>
            </div>
            <div>
              {avgResolutionTime?.avg_days?.toFixed(1) || 0}
              <span>Avg. resolution, days</span>
            </div>
          </div>

          {/* Departments and Categories - Reference style with bar charts */}
          <div className="two">
            <div className="box pad">
              <h2>By department</h2>
              {departments?.departments?.slice(0, 5).map((dept) => {
                const maxCount = getMaxCount(departments?.departments || []);
                const width = maxCount > 0 ? (dept.count / maxCount) * 100 : 0;
                return (
                  <div key={dept.department_id} className="bar">
                    <span>{dept.department_name}</span>
                    <i style={{ width: `${width}%` }}></i>
                    <span>{dept.count}</span>
                  </div>
                );
              })}
            </div>
            <div className="box pad">
              <h2>By category</h2>
              {categories?.categories?.slice(0, 5).map((cat) => {
                const maxCount = getMaxCount(categories?.categories || []);
                const width = maxCount > 0 ? (cat.count / maxCount) * 100 : 0;
                return (
                  <div key={cat.category_id} className="bar">
                    <span>{cat.category_name}</span>
                    <i style={{ width: `${width}%` }}></i>
                    <span>{cat.count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent complaints table */}
          <div className="box" id="recent">
            <Table
              columns={[
                { key: 'reference_number', header: 'Reference' },
                { key: 'subject', header: 'Subject' },
                { key: 'status', header: 'Status' },
                { key: 'created_at', header: 'Created' },
              ]}
              data={recentComplaints?.complaints?.slice(0, 5).map((comp) => ({
                id: comp.id,
                reference_number: comp.reference_number,
                subject: comp.subject,
                status: <StatusLabel status={comp.is_overdue ? 'Overdue' : comp.status} />,
                created_at: new Date(comp.created_at).toLocaleDateString(),
              })) || []}
              onRowClick={() => router.push(`/staff/complaints`)}
            />
          </div>
        </>
      ) : (
        <>
          {/* Student view - Reference style */}
          <div className="box pad">
            <h2>My complaints</h2>
            {recentComplaints?.complaints && recentComplaints.complaints.length > 0 ? (
              <Table
                columns={[
                  { key: 'reference_number', header: 'Reference' },
                  { key: 'subject', header: 'Subject' },
                  { key: 'status', header: 'Status' },
                  { key: 'created_at', header: 'Created' },
                ]}
                data={recentComplaints.complaints.map((comp) => ({
                  reference_number: comp.reference_number,
                  subject: comp.subject,
                  status: <StatusLabel status={comp.is_overdue ? 'Overdue' : comp.status} />,
                  created_at: new Date(comp.created_at).toLocaleDateString(),
                }))}
                onRowClick={() => router.push('/student/my-complaints')}
              />
            ) : (
              <div className="text-center py-12 text-[var(--muted)] text-sm">
                No complaints yet. Submit your first complaint to get started.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
