import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const PUBLIC_API_KEY = import.meta.env.VITE_PUBLIC_API_KEY;

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (PUBLIC_API_KEY) {
    config.headers['x-site-access-key'] = PUBLIC_API_KEY;
  }

  return config;
});

export async function fetchSettings() {
  const { data } = await api.get('/settings');
  return data.data;
}

export async function fetchServices() {
  const { data } = await api.get('/services');
  return data.data;
}

export async function fetchServiceBySlug(slug: string) {
  const { data } = await api.get(`/services/${slug}`);
  return data.data;
}

export async function fetchProjects(params?: Record<string, string>) {
  const { data } = await api.get('/projects', { params });
  return data;
}

export async function fetchFeaturedProjects() {
  const { data } = await api.get('/projects/featured');
  return data.data;
}

export async function fetchProjectBySlug(slug: string) {
  const { data } = await api.get(`/projects/${slug}`);
  return data.data;
}

export async function fetchBlogs(params?: Record<string, string>) {
  const { data } = await api.get('/blogs', { params });
  return data;
}

export async function fetchFeaturedBlogs() {
  const { data } = await api.get('/blogs/featured');
  return data.data;
}

export async function fetchBlogBySlug(slug: string) {
  const { data } = await api.get(`/blogs/${slug}`);
  return data.data;
}

export async function fetchBlogCategories() {
  const { data } = await api.get('/blogs/categories');
  return data.data;
}

export async function fetchTeam() {
  const { data } = await api.get('/team');
  return data.data;
}

export async function fetchTeamByLevel() {
  const { data } = await api.get('/team/by-level');
  return data.data;
}

export async function fetchTestimonials() {
  const { data } = await api.get('/testimonials');
  return data.data;
}

export async function fetchJobPositions() {
  const { data } = await api.get('/careers/positions');
  return data.data;
}

export async function fetchJobPositionBySlug(slug: string) {
  const { data } = await api.get(`/careers/positions/${slug}`);
  return data.data;
}

export async function fetchOpenPositions() {
  const { data } = await api.get('/careers/open-positions');
  return data.data;
}

export async function submitApplication(formData: FormData) {
  const { data } = await api.post('/careers/apply', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function submitContact(payload: Record<string, string>) {
  const { data } = await api.post('/contacts', payload);
  return data;
}
