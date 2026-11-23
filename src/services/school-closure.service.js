export const schoolClosureService = {
  list: async (axiosInstance, role, params = {}) => {
    const response = await axiosInstance.get(`/${role}/school-closures`, { params });
    return response.data;
  },

  create: async (axiosInstance, role, payload) => {
    const response = await axiosInstance.post(`/${role}/school-closures`, payload);
    return response.data;
  },

  update: async (axiosInstance, role, id, payload) => {
    const response = await axiosInstance.put(`/${role}/school-closures/${id}`, payload);
    return response.data;
  },

  toggle: async (axiosInstance, role, id) => {
    const response = await axiosInstance.patch(`/${role}/school-closures/${id}/toggle`);
    return response.data;
  },

  remove: async (axiosInstance, role, id) => {
    const response = await axiosInstance.delete(`/${role}/school-closures/${id}`);
    return response.data;
  },

  generate: async (axiosInstance, role, year) => {
    const response = await axiosInstance.post(`/${role}/school-closures/generate`, { year });
    return response.data;
  },
};
