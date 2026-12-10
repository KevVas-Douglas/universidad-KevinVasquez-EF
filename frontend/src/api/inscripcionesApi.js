import axiosClient from './axiosClient';

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );
}

export const inscripcionesApi = {
  async list(filters = {}) {
    const { data } = await axiosClient.get('/inscripciones', {
      params: cleanParams(filters),
    });
    return data;
  },

  async create(payload) {
    const { data } = await axiosClient.post('/inscripciones', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await axiosClient.patch(`/inscripciones/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await axiosClient.delete(`/inscripciones/${id}`);
    return data;
  },
};
