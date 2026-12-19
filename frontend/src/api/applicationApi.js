import { request } from './client';

const buildQuery = ({ q, city, status } = {}) => {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (city) params.set('city', city);
  if (status) params.set('status', status);
  const query = params.toString();
  return query ? `?${query}` : '';
};

export const fetchApplications = async (filters) =>
  (await request(`/applications${buildQuery(filters)}`)).json();

export const fetchCities = async () =>
  (await request('/applications/cities')).json();

export const uploadCsv = async (file) => {
  const form = new FormData();
  form.append('file', file);
  return (await request('/applications/upload', { method: 'POST', body: form })).json();
};

export const updateStatus = async (id, status) =>
  (await request(`/applications/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })).json();

export const deleteApplication = async (id) =>
  (await request(`/applications/${id}`, { method: 'DELETE' })).json();

export const removeDuplicates = async () =>
  (await request('/applications/duplicates', { method: 'DELETE' })).json();

export const exportApplications = async (filters) => {
  const res = await request(`/applications/export${buildQuery(filters)}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'applications.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
