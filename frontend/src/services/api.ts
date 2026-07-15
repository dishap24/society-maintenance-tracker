const API_BASE_URL = 'http://localhost:5000/api';

export interface User {
  id: string;
  email: string;
  role: 'resident' | 'admin';
  name: string;
  unit?: string;
}

export interface ComplaintHistory {
  status: string;
  priority: string;
  updatedBy: string;
  note: string;
  timestamp: string;
}

export interface Complaint {
  id: string;
  residentId: string;
  residentName: string;
  unit: string;
  category: 'Water' | 'Electricity' | 'Cleaning' | 'Security' | 'Lift' | 'Parking' | 'Other';
  description: string;
  imageUrl: string | null;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  updatedAt: string;
  overdue: boolean;
  history: ComplaintHistory[];
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  isImportant: boolean;
  createdAt: string;
  createdBy: string;
}

export interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  overdue: number;
}

export const api = {
  getApiUrl: (path: string) => `http://localhost:5000${path}`,

  async login(credentials: Record<string, string>): Promise<{ user: User; token: string }> {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Login failed' }));
      throw new Error(err.message || 'Login failed');
    }
    return res.json();
  },

  async getDashboardStats(residentId?: string): Promise<DashboardStats> {
    const url = residentId 
      ? `${API_BASE_URL}/dashboard?residentId=${encodeURIComponent(residentId)}`
      : `${API_BASE_URL}/dashboard`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch dashboard stats');
    return res.json();
  },

  async getNotices(): Promise<Notice[]> {
    const res = await fetch(`${API_BASE_URL}/notices`);
    if (!res.ok) throw new Error('Failed to fetch notices');
    return res.json();
  },

  async createNotice(notice: Partial<Notice>): Promise<Notice> {
    const res = await fetch(`${API_BASE_URL}/notices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notice),
    });
    if (!res.ok) throw new Error('Failed to create notice');
    return res.json();
  },

  async deleteNotice(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/notices/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete notice');
  },

  async getComplaints(filters?: { residentId?: string; category?: string; status?: string }): Promise<Complaint[]> {
    const params = new URLSearchParams();
    if (filters?.residentId) params.append('residentId', filters.residentId);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.status) params.append('status', filters.status);

    const res = await fetch(`${API_BASE_URL}/complaints?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch complaints');
    return res.json();
  },

  async getComplaintDetails(id: string): Promise<Complaint> {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}`);
    if (!res.ok) throw new Error('Failed to fetch complaint details');
    return res.json();
  },

  async raiseComplaint(formData: FormData): Promise<Complaint> {
    const res = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      body: formData, // Fetch automatically handles boundaries for FormData
    });
    if (!res.ok) throw new Error('Failed to submit complaint');
    return res.json();
  },

  async updateComplaint(id: string, update: { status?: string; priority?: string; note?: string }): Promise<Complaint> {
    const res = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(update),
    });
    if (!res.ok) throw new Error('Failed to update complaint');
    return res.json();
  },
};
