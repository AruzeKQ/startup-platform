import { apiClient } from "../../../services/apiClients.js";

export const projectApi = {
    getProject: ({ q = '', location = '' } = {}) => {
        const params = new URLSearchParams();
        if (q.trim()) params.append('q', q.trim());
        if (location) params.append('location', location);
        const queryString = params.toString();
        return apiClient.get(queryString ? `/projects?${queryString}` : '/projects');
    },
    getProjectById: (id) => apiClient.get(`/projects/${id}`),
    postProject: (data) => apiClient.post('/projects', data),
    updateProject: (id, data) => apiClient.put(`/projects/${id}`, data),
    deleteProject: (id) => apiClient.delete(`/projects/${id}`),
    applyProject: (projectId, data) => apiClient.post(`/projects/${projectId}/apply`, data),
};
