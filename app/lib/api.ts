const API_BASE_URL = 'http://localhost:8000/api';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth_token');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
    const errorMessage = typeof error.detail === 'string'
      ? error.detail
      : JSON.stringify(error.detail);
    throw new Error(errorMessage || 'An error occurred');
  }

  return response.json();
}

export const authApi = {
  signup: (email: string | null, password: string, student_id: string | null, name: string) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, student_id, name }),
    }),
  login: (email: string, password: string) =>{
console.log("Login API called");
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
  logout: () =>
    apiRequest('/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
};

// Complaints API
export const complaintsApi = {
  submit: (data: Record<string, unknown>) =>
    apiRequest('/complaints/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  list: (params?: string) =>
    apiRequest(`/complaints/list${params ? `?${params}` : ''}`),
  my: (params?: string) =>
    apiRequest(`/complaints/my${params ? `?${params}` : ''}`),
  getById: (id: number) =>
    apiRequest(`/complaints/${id}`),
  update: (id: number, data: Record<string, unknown>) =>
    apiRequest(`/complaints/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  addResponse: (id: number, message: string) =>
    apiRequest(`/complaints/${id}/response`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),
  getSimilar: (id: number) =>
    apiRequest(`/complaints/${id}/similar`),
};

// Admin API
export const adminApi = {
  getUsers: () => apiRequest('/admin/users'),
  createUser: (data: Record<string, unknown>) =>
    apiRequest('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateUser: (id: number, data: Record<string, unknown>) =>
    apiRequest(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteUser: (id: number) =>
    apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
  getDepartments: () => apiRequest('/admin/departments'),
  createDepartment: (name: string) =>
    apiRequest('/admin/departments', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  updateDepartment: (id: number, name: string) =>
    apiRequest(`/admin/departments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    }),
  deleteDepartment: (id: number) =>
    apiRequest(`/admin/departments/${id}`, { method: 'DELETE' }),
  getCategories: () => apiRequest('/admin/categories'),
  createCategory: (name: string) =>
    apiRequest('/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  updateCategory: (id: number, name: string) =>
    apiRequest(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    }),
  deleteCategory: (id: number) =>
    apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),
  getCategoryKeywords: (categoryId: number) =>
    apiRequest(`/admin/categories/${categoryId}/keywords`),
  addCategoryKeyword: (categoryId: number, keyword: string) =>
    apiRequest(`/admin/categories/${categoryId}/keywords`, {
      method: 'POST',
      body: JSON.stringify({ keyword }),
    }),
  deleteKeyword: (id: number) =>
    apiRequest(`/admin/keywords/${id}`, { method: 'DELETE' }),
};

// Analytics API
export const analyticsApi = {
  getStats: (params?: string) =>
    apiRequest(`/analytics/stats${params ? `?${params}` : ''}`),
  getDepartments: (params?: string) =>
    apiRequest(`/analytics/departments${params ? `?${params}` : ''}`),
  getCategories: (params?: string) =>
    apiRequest(`/analytics/categories${params ? `?${params}` : ''}`),
  getTopTerms: (params?: string) =>
    apiRequest(`/analytics/top-terms${params ? `?${params}` : ''}`),
  getTopPhrases: (params?: string) =>
    apiRequest(`/analytics/top-phrases${params ? `?${params}` : ''}`),
  getTimeline: (params?: string) =>
    apiRequest(`/analytics/timeline${params ? `?${params}` : ''}`),
  getAvgResolutionTime: (params?: string) =>
    apiRequest(`/analytics/avg-resolution-time${params ? `?${params}` : ''}`),
  export: (params?: string) =>
    apiRequest(`/analytics/export${params ? `?${params}` : ''}`),
};
