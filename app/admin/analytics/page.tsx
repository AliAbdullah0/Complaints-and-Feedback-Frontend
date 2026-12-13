'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth';
import { analyticsApi, adminApi } from '../../lib/api';
import AppShell from '../../components/AppShell';
import PageLoading from '../../components/PageLoading';

interface AnalyticsStats {
  total?: number;
  resolved?: number;
  pending?: number;
  overdue?: number;
}

interface DepartmentStat {
  department_id: number;
  department_name: string;
  count: number;
}

interface CategoryStat {
  category_id: number;
  category_name: string;
  count: number;
}

interface TermStat {
  term: string;
  count: number;
}

interface AvgResolutionTime {
  avg_days?: number;
}

interface UserRecord {
  id: number;
  email: string;
  role: string;
  name?: string;
  student_id?: string;
}

interface NamedRecord {
  id: number;
  name: string;
}

interface KeywordRecord {
  id: number;
  keyword: string;
}

interface FormState {
  id?: number;
  email?: string;
  password?: string;
  role?: string;
  student_id?: string;
  name?: string;
  keyword?: string;
}

export default function AnalyticsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('analytics');
  const [dateRange, setDateRange] = useState('30');
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [departmentData, setDepartmentData] = useState<DepartmentStat[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryStat[]>([]);
  const [topTerms, setTopTerms] = useState<TermStat[]>([]);
  const [avgResolutionTime, setAvgResolutionTime] = useState<AvgResolutionTime | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  // Management data
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [departments, setDepartments] = useState<NamedRecord[]>([]);
  const [categories, setCategories] = useState<NamedRecord[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [keywords, setKeywords] = useState<KeywordRecord[]>([]);

  // Form states
  const [showUserForm, setShowUserForm] = useState(false);
  const [showDeptForm, setShowDeptForm] = useState(false);
  const [showCatForm, setShowCatForm] = useState(false);
  const [showKeywordForm, setShowKeywordForm] = useState(false);
  const [formData, setFormData] = useState<FormState>({});

  const fetchAnalyticsData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [statsRes, deptRes, catRes, termsRes, avgRes] = await Promise.all([
        analyticsApi.getStats(),
        analyticsApi.getDepartments(),
        analyticsApi.getCategories(),
        analyticsApi.getTopTerms(),
        analyticsApi.getAvgResolutionTime()
      ]);

      setStats(statsRes);
      setDepartmentData(deptRes.departments || []);
      setCategoryData(catRes.categories || []);
      setTopTerms(termsRes.terms || []);
      setAvgResolutionTime(avgRes);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const fetchManagementData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [usersRes, deptsRes, catsRes] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getDepartments(),
        adminApi.getCategories()
      ]);

      setUsers(usersRes.users || []);
      setDepartments(deptsRes.departments || []);
      setCategories(catsRes.categories || []);
    } catch (error) {
      console.error('Error fetching management data:', error);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (!user) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (activeTab === 'analytics') {
        fetchAnalyticsData();
      } else {
        fetchManagementData();
      }
    });
    return () => {
      active = false;
    };
  }, [user, loading, router, dateRange, activeTab, selectedCategory, fetchAnalyticsData, fetchManagementData]);

  const fetchKeywords = async (categoryId: number) => {
    try {
      const res = await adminApi.getCategoryKeywords(categoryId);
      setKeywords(res.keywords || []);
    } catch (error) {
      console.error('Error fetching keywords:', error);
    }
  };

  // User management
  const handleCreateUser = async () => {
    try {
      await adminApi.createUser({ ...formData });
      setShowUserForm(false);
      setFormData({});
      fetchManagementData();
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Error creating user: ' + (error as Error).message);
    }
  };

  const handleUpdateUser = async (id: number) => {
    try {
      await adminApi.updateUser(id, { ...formData });
      setShowUserForm(false);
      setFormData({});
      fetchManagementData();
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Error updating user: ' + (error as Error).message);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminApi.deleteUser(id);
      fetchManagementData();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Error deleting user: ' + (error as Error).message);
    }
  };

  // Department management
  const handleCreateDepartment = async () => {
    try {
      await adminApi.createDepartment(formData.name || '');
      setShowDeptForm(false);
      setFormData({});
      fetchManagementData();
    } catch (error) {
      console.error('Error creating department:', error);
      alert('Error creating department: ' + (error as Error).message);
    }
  };

  const handleUpdateDepartment = async (id: number) => {
    try {
      await adminApi.updateDepartment(id, formData.name || '');
      setShowDeptForm(false);
      setFormData({});
      fetchManagementData();
    } catch (error) {
      console.error('Error updating department:', error);
      alert('Error updating department: ' + (error as Error).message);
    }
  };

  const handleDeleteDepartment = async (id: number) => {
    if (!confirm('Are you sure you want to delete this department?')) return;
    try {
      await adminApi.deleteDepartment(id);
      fetchManagementData();
    } catch (error) {
      console.error('Error deleting department:', error);
      alert('Error deleting department: ' + (error as Error).message);
    }
  };

  // Category management
  const handleCreateCategory = async () => {
    try {
      await adminApi.createCategory(formData.name || '');
      setShowCatForm(false);
      setFormData({});
      fetchManagementData();
    } catch (error) {
      console.error('Error creating category:', error);
      alert('Error creating category: ' + (error as Error).message);
    }
  };

  const handleUpdateCategory = async (id: number) => {
    try {
      await adminApi.updateCategory(id, formData.name || '');
      setShowCatForm(false);
      setFormData({});
      fetchManagementData();
    } catch (error) {
      console.error('Error updating category:', error);
      alert('Error updating category: ' + (error as Error).message);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await adminApi.deleteCategory(id);
      fetchManagementData();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Error deleting category: ' + (error as Error).message);
    }
  };

  // Keyword management
  const handleAddKeyword = async () => {
    if (!selectedCategory || !formData.keyword) return;
    try {
      await adminApi.addCategoryKeyword(selectedCategory, formData.keyword);
      setFormData({ ...formData, keyword: '' });
      fetchKeywords(selectedCategory);
    } catch (error) {
      console.error('Error adding keyword:', error);
      alert('Error adding keyword: ' + (error as Error).message);
    }
  };

  const handleDeleteKeyword = async (id: number) => {
    if (!confirm('Are you sure you want to delete this keyword?')) return;
    try {
      await adminApi.deleteKeyword(id);
      if (selectedCategory) fetchKeywords(selectedCategory);
    } catch (error) {
      console.error('Error deleting keyword:', error);
      alert('Error deleting keyword: ' + (error as Error).message);
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/analytics/export`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'complaints_export.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const getMaxCount = (items: Array<{ count: number }>) => {
    if (!items || items.length === 0) return 1;
    return Math.max(...items.map((item) => item.count || 0));
  };

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return null;
  }

  if (user.role !== 'admin') {
    router.push('/dashboard');
    return null;
  }

  return (
    <AppShell mobileTitle="Analytics">
      <main>
        <header>
          <div>
            <h1>Admin Panel</h1>
            <p>Manage users, departments, categories, and view analytics.</p>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="box pad" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className={activeTab === 'analytics' ? 'on' : ''}
              onClick={() => setActiveTab('analytics')}
              style={{ padding: '8px 16px', background: activeTab === 'analytics' ? 'var(--new)' : 'var(--panel)', color: 'var(--text)', border: '1px solid var(--line)', cursor: 'pointer' }}
            >
              Analytics
            </button>
            <button
              className={activeTab === 'users' ? 'on' : ''}
              onClick={() => setActiveTab('users')}
              style={{ padding: '8px 16px', background: activeTab === 'users' ? 'var(--new)' : 'var(--panel)', color: 'var(--text)', border: '1px solid var(--line)', cursor: 'pointer' }}
            >
              Users
            </button>
            <button
              className={activeTab === 'departments' ? 'on' : ''}
              onClick={() => setActiveTab('departments')}
              style={{ padding: '8px 16px', background: activeTab === 'departments' ? 'var(--new)' : 'var(--panel)', color: 'var(--text)', border: '1px solid var(--line)', cursor: 'pointer' }}
            >
              Departments
            </button>
            <button
              className={activeTab === 'categories' ? 'on' : ''}
              onClick={() => setActiveTab('categories')}
              style={{ padding: '8px 16px', background: activeTab === 'categories' ? 'var(--new)' : 'var(--panel)', color: 'var(--text)', border: '1px solid var(--line)', cursor: 'pointer' }}
            >
              Categories
            </button>
          </div>
        </div>

        <div id="skeleton" className="body" aria-label="Loading" style={{ display: loadingData ? 'grid' : 'none' }}>
          <div className="sk" style={{ height: '70px' }}></div>
          <div className="sk"></div>
          <div className="sk"></div>
          <div className="sk"></div>
          <div className="sk"></div>
        </div>

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div id="analytics" className="view body" style={{ display: loadingData ? 'none' : 'grid' }}>
            <div className="box pad" style={{ marginBottom: '16px' }}>
              <div className="tools">
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                >
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                </select>
                <button onClick={handleExport}>Export CSV</button>
              </div>
            </div>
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
              {departmentData.slice(0, 5).map((dept) => {
                const maxCount = getMaxCount(departmentData);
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
              {categoryData.slice(0, 5).map((cat) => {
                const maxCount = getMaxCount(categoryData);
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

          {/* Top Terms */}
          <div className="box pad">
            <h2>Most frequently reported issues</h2>
            <div className="space-y-2">
              {topTerms.slice(0, 10).map((item, index) => (
                <div key={index} className="line">
                  <span className="capitalize">{item.term}</span>
                  <span className="tabular-nums">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="view body" style={{ display: loadingData ? 'none' : 'block' }}>
            <div className="box pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2>Users</h2>
                <button onClick={() => { setShowUserForm(true); setFormData({}); }}>
                  + Add User
                </button>
              </div>

              {showUserForm && (
                <div className="box pad" style={{ marginBottom: '16px', background: 'var(--side)' }}>
                  <h3>{formData.id ? 'Edit User' : 'New User'}</h3>
                  <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
                    <input
                      type="email"
                      placeholder="Email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                    />
                    <input
                      type="password"
                      placeholder="Password"
                      value={formData.password || ''}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                    />
                    <select
                      value={formData.role || ''}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                    >
                      <option value="">Select Role</option>
                      <option value="student">Student</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Admin</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Student ID (optional)"
                      value={formData.student_id || ''}
                      onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                      style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                    />
                    <input
                      type="text"
                      placeholder="Name (optional)"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={formData.id ? () => handleUpdateUser(formData.id!) : handleCreateUser}>
                        {formData.id ? 'Update' : 'Create'}
                      </button>
                      <button onClick={() => { setShowUserForm(false); setFormData({}); }}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Role</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Student ID</th>
                    <th style={{ padding: '12px', textAlign: 'right', color: 'var(--muted)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '12px' }}>{user.email}</td>
                      <td style={{ padding: '12px' }}>{user.role}</td>
                      <td style={{ padding: '12px' }}>{user.name || '-'}</td>
                      <td style={{ padding: '12px' }}>{user.student_id || '-'}</td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button
                          onClick={() => { setShowUserForm(true); setFormData(user); }}
                          style={{ padding: '4px 8px', marginRight: '4px' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          style={{ padding: '4px 8px', color: 'var(--bad)' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Departments Tab */}
        {activeTab === 'departments' && (
          <div className="view body" style={{ display: loadingData ? 'none' : 'block' }}>
            <div className="box pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2>Departments</h2>
                <button onClick={() => { setShowDeptForm(true); setFormData({}); }}>
                  + Add Department
                </button>
              </div>

              {showDeptForm && (
                <div className="box pad" style={{ marginBottom: '16px', background: 'var(--side)' }}>
                  <h3>{formData.id ? 'Edit Department' : 'New Department'}</h3>
                  <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
                    <input
                      type="text"
                      placeholder="Department Name"
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={formData.id ? () => handleUpdateDepartment(formData.id!) : handleCreateDepartment}>
                        {formData.id ? 'Update' : 'Create'}
                      </button>
                      <button onClick={() => { setShowDeptForm(false); setFormData({}); }}>Cancel</button>
                    </div>
                  </div>
                </div>
              )}

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>ID</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'right', color: 'var(--muted)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((dept) => (
                    <tr key={dept.id} style={{ borderBottom: '1px solid var(--line)' }}>
                      <td style={{ padding: '12px' }}>{dept.id}</td>
                      <td style={{ padding: '12px' }}>{dept.name}</td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button
                          onClick={() => { setShowDeptForm(true); setFormData(dept); }}
                          style={{ padding: '4px 8px', marginRight: '4px' }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteDepartment(dept.id)}
                          style={{ padding: '4px 8px', color: 'var(--bad)' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div className="view body" style={{ display: loadingData ? 'none' : 'block' }}>
            <div className="two">
              <div className="box pad">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2>Categories</h2>
                  <button onClick={() => { setShowCatForm(true); setFormData({}); }}>
                    + Add Category
                  </button>
                </div>

                {showCatForm && (
                  <div className="box pad" style={{ marginBottom: '16px', background: 'var(--side)' }}>
                    <h3>{formData.id ? 'Edit Category' : 'New Category'}</h3>
                    <div style={{ display: 'grid', gap: '12px', marginTop: '12px' }}>
                      <input
                        type="text"
                        placeholder="Category Name"
                        value={formData.name || ''}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        style={{ padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                      />
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={formData.id ? () => handleUpdateCategory(formData.id!) : handleCreateCategory}>
                          {formData.id ? 'Update' : 'Create'}
                        </button>
                        <button onClick={() => { setShowCatForm(false); setFormData({}); }}>Cancel</button>
                      </div>
                    </div>
                  </div>
                )}

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--line)' }}>
                      <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>ID</th>
                      <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Name</th>
                      <th style={{ padding: '12px', textAlign: 'right', color: 'var(--muted)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr
                        key={cat.id}
                        style={{ borderBottom: '1px solid var(--line)', background: selectedCategory === cat.id ? 'var(--line)' : 'transparent', cursor: 'pointer' }}
                        onClick={() => { setSelectedCategory(cat.id); fetchKeywords(cat.id); }}
                      >
                        <td style={{ padding: '12px' }}>{cat.id}</td>
                        <td style={{ padding: '12px' }}>{cat.name}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); setShowCatForm(true); setFormData(cat); }}
                            style={{ padding: '4px 8px', marginRight: '4px' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.id); }}
                            style={{ padding: '4px 8px', color: 'var(--bad)' }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="box pad">
                <h2>Keywords {selectedCategory && <span style={{ color: 'var(--muted)' }}>(for selected category)</span>}</h2>

                {selectedCategory ? (
                  <>
                    <div className="box pad" style={{ marginBottom: '16px', background: 'var(--side)' }}>
                      <h3>Add Keyword</h3>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        <input
                          type="text"
                          placeholder="Keyword"
                          value={formData.keyword || ''}
                          onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
                          style={{ flex: 1, padding: '8px', background: 'var(--panel)', border: '1px solid var(--line)', color: 'var(--text)' }}
                        />
                        <button onClick={handleAddKeyword}>Add</button>
                      </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--line)' }}>
                          <th style={{ padding: '12px', textAlign: 'left', color: 'var(--muted)' }}>Keyword</th>
                          <th style={{ padding: '12px', textAlign: 'right', color: 'var(--muted)' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {keywords.map((kw) => (
                          <tr key={kw.id} style={{ borderBottom: '1px solid var(--line)' }}>
                            <td style={{ padding: '12px' }}>{kw.keyword}</td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <button
                                onClick={() => handleDeleteKeyword(kw.id)}
                                style={{ padding: '4px 8px', color: 'var(--bad)' }}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : (
                  <p style={{ color: 'var(--muted)' }}>Select a category to view/edit keywords</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}
