import { apiClient } from './apiClient.js';

export const listAdminUsers = async () => (await apiClient.get('/admin/users')).data.users;
export const listRoles = async () => (await apiClient.get('/admin/roles')).data.roles;
export const createAdminUser = async (body) => (await apiClient.post('/admin/users', body)).data.user;
export const updateAdminUser = async (id, changes) => (await apiClient.patch(`/admin/users/${id}`, changes)).data.user;
