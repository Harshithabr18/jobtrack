import api from './api';

const applicationService = {
  async getAll(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== undefined && value !== '' && value !== 'All'
      )
    );
    const { data } = await api.get('/applications', { params: cleanParams });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/applications/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/applications', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/applications/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/applications/${id}`);
    return data;
  },
};

export default applicationService;
