import { apiClient } from './apiClient.js';

const base = (resource) => `/admin/library/${resource}`;
const clean = (params) => Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== '' && v !== undefined && v !== null));

/** Generic client for /admin/library/{regions,locations,categories,communities,sources,profiles,facts}. */
export const libraryService = {
  list: async (resource, params) => (await apiClient.get(base(resource), { params: clean(params) })).data,
  get: async (resource, id) => (await apiClient.get(`${base(resource)}/${id}`)).data.item,
  create: async (resource, body) => (await apiClient.post(base(resource), body)).data.item,
  update: async (resource, id, body) => (await apiClient.patch(`${base(resource)}/${id}`, body)).data.item,
  archive: async (resource, id) => (await apiClient.post(`${base(resource)}/${id}/archive`)).data.item,
  restore: async (resource, id) => (await apiClient.post(`${base(resource)}/${id}/restore`)).data.item,
  languageDecision: async (resource, id, lang, decision, notes) => (await apiClient.post(`${base(resource)}/${id}/languages/${lang}/${decision}`, notes ? { notes } : {})).data.item,
  action: async (resource, id, action, notes) => (await apiClient.post(`${base(resource)}/${id}/${action}`, notes ? { notes } : {})).data.item,
};
