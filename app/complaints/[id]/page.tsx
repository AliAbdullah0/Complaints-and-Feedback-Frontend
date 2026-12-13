'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../../lib/auth';
import { complaintsApi, adminApi } from '../../lib/api';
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
  is_overdue?: boolean;
  department_name?: string;
  category_name?: string;
  student_id?: string;
  student_name?: string;
  student_email?: string;
}

interface StatusHistoryItem {
  id: number;
  old_status?: string;
  new_status: string;
  changed_at: string;
}

interface ComplaintResponseItem {
  id: number;
  message: string;
  created_at: string;
  responder_name?: string;
  responder_role?: string;
}

interface ComplaintDetail {
  complaint?: Complaint;
  status_history?: StatusHistoryItem[];
  responses?: ComplaintResponseItem[];
}

export default function ComplaintDetailPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const complaintId = parseInt(params.id as string);
  
  const [complaintDetail, setComplaintDetail] = useState<ComplaintDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [responseText, setResponseText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isAdminOrStaff, setIsAdminOrStaff] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (!user) return;
    
    setIsAdminOrStaff(user.role === 'admin' || user.role === 'staff');
  }, [user, loading, router]);

  useEffect(() => {
    if (!complaintId) return;
    
    const fetchComplaintDetail = async () => {
      setLoadingDetail(true);
      try {
        const data = await complaintsApi.getById(complaintId);
        setComplaintDetail(data);
        setSelectedStatus(data.complaint?.status || '');
      } catch (error) {
        console.error('Error fetching complaint detail:', error);
        router.push('/dashboard');
      } finally {
        setLoadingDetail(false);
      }
    };

    fetchComplaintDetail();
  }, [complaintId, router]);

  const handleStatusChange = async () => {
    if (!selectedStatus) return;
    try {
      await complaintsApi.update(complaintId, { status: selectedStatus });
      const data = await complaintsApi.getById(complaintId);
      setComplaintDetail(data);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status');
    }
  };

  const handleAddResponse = async () => {
    if (!responseText) return;
    try {
      await complaintsApi.addResponse(complaintId, responseText);
      setResponseText('');
      const data = await complaintsApi.getById(complaintId);
      setComplaintDetail(data);
    } catch (error) {
      console.error('Error adding response:', error);
      alert('Error adding response');
    }
  };

  if (loading || loadingDetail) {
    return <PageLoading />;
  }

  if (!user || !complaintDetail?.complaint) {
    return null;
  }

  const complaint = complaintDetail.complaint;

  return (
    <AppShell mobileTitle={`Complaint ${complaint.reference_number}`}>
      <main>
        <header>
          <div>
            <button 
              onClick={() => router.back()}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--muted)',
                cursor: 'pointer',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Back
            </button>
            <h1>{complaint.reference_number}</h1>
            <p>{complaint.subject}</p>
          </div>
          <div className="tools">
            <StatusLabel status={complaint.is_overdue ? 'Overdue' : complaint.status} />
          </div>
        </header>

        <div className="view body">
          <div className="box pad" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <h3 className="text-[14px] font-medium text-[var(--muted)] mb-1">Description</h3>
                <p className="text-sm text-[var(--text)]">{complaint.description || 'No description provided'}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--muted)] mb-1">Type</h3>
                  <p className="text-sm text-[var(--text)]">{complaint.type}</p>
                </div>
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--muted)] mb-1">Department</h3>
                  <p className="text-sm text-[var(--text)]">{complaint.department_name || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--muted)] mb-1">Category</h3>
                  <p className="text-sm text-[var(--text)]">{complaint.category_name || 'N/A'}</p>
                </div>
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--muted)] mb-1">Created</h3>
                  <p className="text-sm text-[var(--text)]">{new Date(complaint.created_at).toLocaleString()}</p>
                </div>
              </div>

              {complaint.student_email && (
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--muted)] mb-1">Submitted by</h3>
                  <p className="text-sm text-[var(--text)]">
                    {complaint.student_name ? `${complaint.student_name} (${complaint.student_email})` : complaint.student_email}
                    {complaint.student_id && ` • ID: ${complaint.student_id}`}
                  </p>
                </div>
              )}
            </div>
          </div>

          {isAdminOrStaff && (
            <div className="box pad" style={{ marginBottom: '16px' }}>
              <h3 className="text-[14px] font-medium text-[var(--text)] mb-3">Update Status</h3>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    background: 'var(--panel)',
                    border: '1px solid var(--line)',
                    borderRadius: '4px',
                    color: 'var(--text)',
                    fontSize: '13px',
                  }}
                >
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button 
                  onClick={handleStatusChange}
                  disabled={selectedStatus === complaint.status}
                  style={{
                    padding: '8px 16px',
                    background: 'var(--new)',
                    border: 'none',
                    borderRadius: '4px',
                    color: 'var(--text)',
                    cursor: selectedStatus === complaint.status ? 'not-allowed' : 'pointer',
                    opacity: selectedStatus === complaint.status ? 0.5 : 1,
                  }}
                >
                  Update Status
                </button>
              </div>
            </div>
          )}

          {isAdminOrStaff && (
            <div className="box pad" style={{ marginBottom: '16px' }}>
              <h3 className="text-[14px] font-medium text-[var(--text)] mb-3">Add Response</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <textarea
                  rows={4}
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Type your response..."
                  style={{
                    padding: '12px',
                    background: 'var(--panel)',
                    border: '1px solid var(--line)',
                    borderRadius: '4px',
                    color: 'var(--text)',
                    fontSize: '13px',
                    resize: 'vertical',
                  }}
                />
                <button 
                  onClick={handleAddResponse}
                  disabled={!responseText}
                  style={{
                    padding: '8px 16px',
                    background: 'var(--new)',
                    border: 'none',
                    borderRadius: '4px',
                    color: 'var(--text)',
                    cursor: !responseText ? 'not-allowed' : 'pointer',
                    opacity: !responseText ? 0.5 : 1,
                    alignSelf: 'flex-start',
                  }}
                >
                  Send Response
                </button>
              </div>
            </div>
          )}

          <div className="box pad" style={{ marginBottom: '16px' }}>
            <h3 className="text-[14px] font-medium text-[var(--text)] mb-3">Status History</h3>
            {complaintDetail.status_history && complaintDetail.status_history.length > 0 ? (
              <div className="space-y-3">
                {complaintDetail.status_history.map((history) => (
                  <div key={history.id} className="flex items-start gap-3 text-sm">
                    <div style={{ 
                      width: '8px', 
                      height: '8px', 
                      background: 'var(--new)', 
                      borderRadius: '50%', 
                      marginTop: '6px',
                      flexShrink: 0 
                    }}></div>
                    <div>
                      <p className="text-[var(--text)]">
                        {history.old_status ? `Changed from ${history.old_status} to ` : ''}{history.new_status}
                      </p>
                      <p className="text-xs text-[var(--muted)]">{new Date(history.changed_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--muted)]">No status history available</p>
            )}
          </div>

          <div className="box pad">
            <h3 className="text-[14px] font-medium text-[var(--text)] mb-3">Responses</h3>
            {(complaintDetail.responses?.length ?? 0) > 0 ? (
              <div className="space-y-3">
                {complaintDetail.responses?.map((response) => (
                  <div key={response.id} style={{ 
                    padding: '12px', 
                    background: 'var(--panel)', 
                    borderRadius: '4px',
                    border: '1px solid var(--line)' 
                  }}>
                    <p className="text-sm text-[var(--text)]">{response.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <p className="text-xs text-[var(--muted)]">
                        {response.responder_name || 'Unknown'}
                        {response.responder_role && ` (${response.responder_role})`}
                      </p>
                      <span className="text-xs text-[var(--muted)]">•</span>
                      <p className="text-xs text-[var(--muted)]">{new Date(response.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--muted)]">No responses yet</p>
            )}
          </div>
        </div>
      </main>
    </AppShell>
  );
}
