const fileTransfer = {
  timeout: 0,
  maxBodyLength: Infinity,
  maxContentLength: Infinity,
  transformRequest: [(data, headers) => {
    if (headers?.delete) headers.delete("Content-Type");
    else if (headers) delete headers["Content-Type"];
    return data;
  }],
};

export const documentVaultService = {
  getCategories: async (axiosInstance, role) => {
    const response = await axiosInstance.get(`/${role}/document-vault/categories`);
    return response.data;
  },

  getExpiringSummary: async (axiosInstance) => {
    const response = await axiosInstance.get("/owner/document-vault/expiring-summary");
    return response.data;
  },

  list: async (axiosInstance, role, params) => {
    const response = await axiosInstance.get(`/${role}/document-vault`, { params });
    return response.data;
  },

  show: async (axiosInstance, role, id) => {
    const response = await axiosInstance.get(`/${role}/document-vault/${id}`);
    return response.data;
  },

  getFile: async (axiosInstance, role, id) => {
    const response = await axiosInstance.get(`/${role}/document-vault/${id}/file`, {
      responseType: "blob",
      timeout: 0,
      maxContentLength: Infinity,
    });
    return response.data;
  },

  upload: async (axiosInstance, role, formData) => {
    const response = await axiosInstance.post(`/${role}/document-vault`, formData, fileTransfer);
    return response.data;
  },

  update: async (axiosInstance, role, id, formData) => {
    const response = await axiosInstance.post(`/${role}/document-vault/${id}`, formData, fileTransfer);
    return response.data;
  },

  remove: async (axiosInstance, role, id) => {
    const response = await axiosInstance.delete(`/${role}/document-vault/${id}`);
    return response.data;
  },

  listDeleteRequests: async (axiosInstance, params = {}) => {
    const response = await axiosInstance.get("/owner/document-vault/delete-requests", { params });
    return response.data;
  },

  approveDeleteRequest: async (axiosInstance, id) => {
    const response = await axiosInstance.post(`/owner/document-vault/delete-requests/${id}/approve`);
    return response.data;
  },

  rejectDeleteRequest: async (axiosInstance, id, notes) => {
    const response = await axiosInstance.post(`/owner/document-vault/delete-requests/${id}/reject`, { notes });
    return response.data;
  },
};
