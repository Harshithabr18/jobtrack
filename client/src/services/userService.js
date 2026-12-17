import api from './api';

const userService = {
  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data;
  },
};

export default userService;
