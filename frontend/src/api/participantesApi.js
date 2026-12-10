import axiosClient from './axiosClient';

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
}

export const participantesApi = {
  async list(filters = {}) {
    const { data } = await axiosClient.get('/participantes', {
      params: cleanParams(filters),
    });
    return data;
  },

  async getById(id) {
    const { data } = await axiosClient.get(`/participantes/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await axiosClient.post('/participantes', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await axiosClient.put(`/participantes/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await axiosClient.delete(`/participantes/${id}`);
    return data;
  },
};
