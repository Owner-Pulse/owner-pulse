export const directorTaskAssignService = {
    get_task_list: async (axiosInstance, params) => {
        try {
            const response = await axiosInstance.get("/director/task", { params });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    create_task: async (axiosInstance, payload) => {
        try {
            const response = await axiosInstance.post("/director/task/store", payload, {
                headers: {
                    "Content-Type": "multipart/form-data",
                }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    in_progress_task: async (id, axiosInstance) => {
        try {
            const response = await axiosInstance.post(`/director/task/in-progress/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    complete_task: async (id, axiosInstance) => {
        try {
            const response = await axiosInstance.post(`/director/task/complete/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    get_single_task: async (id, axiosInstance) => {
        try {
            const response = await axiosInstance.get(`/director/task/show/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    update_task: async (id, payload, axiosInstance) => {
        try {
            const response = await axiosInstance.post(`/director/task/update/${id}`, payload, {
                headers: {
                    "Content-Type": "multipart/form-data",
                }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    delete_task: async (id, axiosInstance) => {
        try {
            const response = await axiosInstance.delete(`/director/task/delete/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    download_attachment: async (axiosInstance, taskId, attachmentId) => {
        const response = await axiosInstance.get(
            `/director/task/${taskId}/attachments/${attachmentId}/download`,
            { responseType: "blob" }
        );
        return response;
    },

    delete_attachment: async (axiosInstance, taskId, attachmentId) => {
        const response = await axiosInstance.delete(`/director/task/${taskId}/attachments/${attachmentId}`);
        return response.data;
    },
};

