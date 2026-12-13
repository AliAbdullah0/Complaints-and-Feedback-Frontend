'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth';
import { complaintsApi, adminApi } from '../../lib/api';
import AppShell from '../../components/AppShell';
import PageLoading from '../../components/PageLoading';

interface Department {
  id: number;
  name: string;
}

export default function SubmitComplaintPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formData, setFormData] = useState({
    type: 'complaint',
    subject: '',
    description: '',
    department_id: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (!user) return;
    let active = true;
    adminApi
      .getDepartments()
      .then((data) => {
        if (active) {
          setDepartments(data.departments || []);
        }
      })
      .catch((error) => {
        console.error('Error fetching departments:', error);
      });
    return () => {
      active = false;
    };
  }, [user, loading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (formData.subject.length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }
    if (formData.description.length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await complaintsApi.submit({
        ...formData,
        department_id: formData.department_id ? parseInt(formData.department_id) : null,
        student_id: user?.student_id || user?.id.toString() || '',
      });
      setReferenceNumber(response.reference_number);
      setSubmitted(true);
    } catch (error: unknown) {
      setErrors({ submit: error instanceof Error ? error.message : 'Failed to submit complaint' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return null;
  }

  if (submitted) {
    return (
      <AppShell mobileTitle="New complaint">
        <main>
          <header>
            <div>
              <h1>New complaint</h1>
              <p>It will be sent to the responsible department</p>
            </div>
          </header>
          <div className="body">
            <div className="box pad" style={{ maxWidth: '560px', margin: '0 auto' }}>
              <h2 className="text-[16px] font-semibold text-[var(--text)] mb-2">Complaint submitted</h2>
              <p className="text-[var(--muted)] text-sm mb-6">Your complaint has been successfully submitted.</p>
              <div className="field mb-6">
                <p className="text-[12px] text-[var(--muted)] mb-1">Reference number</p>
                <p className="text-[16px] font-mono text-[var(--text)]">{referenceNumber}</p>
              </div>
              <p className="text-sm text-[var(--muted)] mb-6">Save this reference number to track your complaint status.</p>
              <button
                className="p"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ type: 'complaint', subject: '', description: '', department_id: '' });
                }}
              >
                Submit another complaint
              </button>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell mobileTitle="New complaint">
      <main>
        <header>
          <div>
            <h1>New complaint</h1>
            <p>It will be sent to the responsible department</p>
          </div>
        </header>
        <div id="skeleton" className="body" aria-label="Loading" style={{ display: submitting ? 'grid' : 'none' }}>
          <div className="sk" style={{ height: '70px' }}></div>
          <div className="sk"></div>
          <div className="sk"></div>
          <div className="sk"></div>
          <div className="sk"></div>
        </div>
        <div id="submit" className="view body" style={{ display: submitting ? 'none' : 'grid' }}>
          <div style={{ maxWidth: '560px', display: 'grid', gap: '14px' }}>
            <label>
              Subject
              <input
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Brief description of the issue"
                required
              />
            </label>
            <label>
              Category
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="complaint">Complaint</option>
                <option value="suggestion">Suggestion</option>
                <option value="feedback">Feedback</option>
              </select>
            </label>
            <label>
              Description
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Provide detailed information about your complaint..."
                rows={6}
                required
              />
            </label>
            <label>
              Department (optional)
              <select
                name="department_id"
                value={formData.department_id}
                onChange={handleChange}
              >
                <option value="">Select a department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </label>
            {errors.submit && (
              <div className="field" style={{ color: 'var(--bad)' }}>
                {errors.submit}
              </div>
            )}
            <div>
              <button className="p" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit complaint'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
