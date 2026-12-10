import axiosClient from './axiosClient';

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
}

export const eventosApi = {
  async getResumen() {
    const { data } = await axiosClient.get('/resumen');
    return data;
  },

  async list(filters = {}) {
    const { data } = await axiosClient.get('/eventos', {
      params: cleanParams(filters),
    });
    return data;
  },

  async getById(id) {
    const { data } = await axiosClient.get(`/eventos/${id}`);
    return data;
  },

  async getInscritos(id) {
    const { data } = await axiosClient.get(`/eventos/${id}/inscritos`);
    return data;
  },

  async create(payload) {
    const { data } = await axiosClient.post('/eventos', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await axiosClient.put(`/eventos/${id}`, payload);
    return data;
  },

  async patch(id, payload) {
    const { data } = await axiosClient.patch(`/eventos/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await axiosClient.delete(`/eventos/${id}`);
    return data;
  },
};
