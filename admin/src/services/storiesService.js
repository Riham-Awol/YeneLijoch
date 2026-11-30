import { apiClient } from './apiClient.js';

const S = '/admin/stories';
const clean = (p) => Object.fromEntries(Object.entries(p || {}).filter(([, v]) => v !== '' && v !== undefined && v !== null));

export const storiesService = {
  list: async (params) => (await apiClient.get(S, { params: clean(params) })).data,
  get: async (id) => (await apiClient.get(`${S}/${id}`)).data.story,
  create: async (body) => (await apiClient.post(S, body)).data.story,
  update: async (id, body) => (await apiClient.patch(`${S}/${id}`, body)).data.story,
  addCharacter: async (id, body) => (await apiClient.post(`${S}/${id}/characters`, body)).data.story,
  updateCharacter: async (id, cid, body) => (await apiClient.patch(`${S}/${id}/characters/${cid}`, body)).data.story,
  deleteCharacter: async (id, cid) => (await apiClient.delete(`${S}/${id}/characters/${cid}`)).data.story,
  addSlide: async (id, body) => (await apiClient.post(`${S}/${id}/slides`, body)).data,
  updateSlide: async (id, sid, body) => (await apiClient.patch(`${S}/${id}/slides/${sid}`, body)).data.story,
  deleteSlide: async (id, sid) => (await apiClient.delete(`${S}/${id}/slides/${sid}`)).data.story,
  reorder: async (id, slideIds) => (await apiClient.put(`${S}/${id}/slides/order`, { slideIds })).data.story,
  action: async (id, action, notes) => (await apiClient.post(`${S}/${id}/${action}`, notes ? { notes } : {})).data.story,
};
