import axios from 'axios';
import { adminPath } from './paths';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = adminPath('/login');
    }
    return Promise.reject(err);
  }
);

export const adminApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  changePassword: (current_password: string, new_password: string) => api.put('/auth/change-password', { current_password, new_password }),
  dashboard: () => api.get('/admin/analytics/dashboard'),
  // Services
  getServices: (params?: any) => api.get('/admin/services', { params }),
  getService: (id: number) => api.get(`/admin/services/${id}`),
  createService: (data: any) => api.post('/admin/services', data),
  updateService: (id: number, data: any) => api.put(`/admin/services/${id}`, data),
  deleteService: (id: number) => api.delete(`/admin/services/${id}`),
  // Projects
  getProjects: (params?: any) => api.get('/admin/projects', { params }),
  getProject: (id: number) => api.get(`/admin/projects/${id}`),
  createProject: (data: any) => api.post('/admin/projects', data),
  updateProject: (id: number, data: any) => api.put(`/admin/projects/${id}`, data),
  deleteProject: (id: number) => api.delete(`/admin/projects/${id}`),
  // Blogs
  getBlogs: (params?: any) => api.get('/admin/blogs', { params }),
  getBlog: (id: number) => api.get(`/admin/blogs/${id}`),
  createBlog: (data: any) => api.post('/admin/blogs', data),
  updateBlog: (id: number, data: any) => api.put(`/admin/blogs/${id}`, data),
  deleteBlog: (id: number) => api.delete(`/admin/blogs/${id}`),
  // Team
  getTeam: (params?: any) => api.get('/admin/team', { params }),
  getTeamMember: (id: number) => api.get(`/admin/team/${id}`),
  createTeamMember: (data: any) => api.post('/admin/team', data),
  updateTeamMember: (id: number, data: any) => api.put(`/admin/team/${id}`, data),
  deleteTeamMember: (id: number) => api.delete(`/admin/team/${id}`),
  // Testimonials
  getTestimonials: (params?: any) => api.get('/admin/testimonials', { params }),
  getTestimonial: (id: number) => api.get(`/admin/testimonials/${id}`),
  createTestimonial: (data: any) => api.post('/admin/testimonials', data),
  updateTestimonial: (id: number, data: any) => api.put(`/admin/testimonials/${id}`, data),
  deleteTestimonial: (id: number) => api.delete(`/admin/testimonials/${id}`),
  // Contacts
  getContacts: (params?: any) => api.get('/admin/contacts', { params }),
  getContact: (id: number) => api.get(`/admin/contacts/${id}`),
  updateContactStatus: (id: number, data: any) => api.put(`/admin/contacts/${id}/status`, data),
  deleteContact: (id: number) => api.delete(`/admin/contacts/${id}`),
  // Applications
  getApplications: (params?: any) => api.get('/admin/applications', { params }),
  getApplication: (id: number) => api.get(`/admin/applications/${id}`),
  updateApplicationStatus: (id: number, data: any) => api.put(`/admin/applications/${id}/status`, data),
  deleteApplication: (id: number) => api.delete(`/admin/applications/${id}`),
  // Career Positions
  getCareerPositions: (params?: any) => api.get('/admin/career-positions', { params }),
  getCareerPosition: (id: number) => api.get(`/admin/career-positions/${id}`),
  createCareerPosition: (data: any) => api.post('/admin/career-positions', data),
  updateCareerPosition: (id: number, data: any) => api.put(`/admin/career-positions/${id}`, data),
  deleteCareerPosition: (id: number) => api.delete(`/admin/career-positions/${id}`),
  // Settings
  getSettings: (params?: any) => api.get('/admin/settings', { params }),
  updateSettings: (settings: any[]) => api.put('/admin/settings/batch', { settings }),
  updateSetting: (id: number, data: any) => api.put(`/admin/settings/${id}`, data),
  // Uploads
  uploadImage: (file: File) => { const fd = new FormData(); fd.append('image', file); return api.post('/admin/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); },
  uploadImages: (files: File[]) => {
    const fd = new FormData();
    files.forEach((file) => fd.append('images', file));
    return api.post('/admin/uploads/images', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  uploadVideo: (file: File) => {
    const fd = new FormData();
    fd.append('video', file);
    return api.post('/admin/uploads/video', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};
