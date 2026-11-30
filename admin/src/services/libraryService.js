import { apiClient } from './apiClient.js';

const clean = (params) => Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== '' && v !== undefined && v !== null));

/** Generic client for a family of admin resources, e.g. /admin/library/facts or /admin/education/quizzes. */
export function makeResourceService(prefix) {
  const base = (resource) => `${prefix}/${resource}`;
  return {
  list: async (resource, params) => (await apiClient.get(base(resource), { params: clean(params) })).data,
  get: async (resource, id) => (await apiClient.get(`${base(resource)}/${id}`)).data.item,
  create: async (resource, body) => (await apiClient.post(base(resource), body)).data.item,
  update: async (resource, id, body) => (await apiClient.patch(`${base(resource)}/${id}`, body)).data.item,
  archive: async (resource, id) => (await apiClient.post(`${base(resource)}/${id}/archive`)).data.item,
  restore: async (resource, id) => (await apiClient.post(`${base(resource)}/${id}/restore`)).data.item,
  languageDecision: async (resource, id, lang, decision, notes) => (await apiClient.post(`${base(resource)}/${id}/languages/${lang}/${decision}`, notes ? { notes } : {})).data.item,
  action: async (resource, id, action, notes) => (await apiClient.post(`${base(resource)}/${id}/${action}`, notes ? { notes } : {})).data.item,
  /** POST/PATCH/PUT/DELETE on a sub-path (questions, items…); returns the updated parent item. */
  sub: async (resource, id, method, path, body) => (await apiClient.request({ method, url: `${base(resource)}/${id}/${path}`, data: body })).data.item,
  };
}

/** /admin/library/{regions,locations,categories,communities,sources,profiles,facts}. */
export const libraryService = makeResourceService('/admin/library');
/** /admin/education/{vocabulary,quizzes,games}. */
export const educationService = makeResourceService('/admin/education');
