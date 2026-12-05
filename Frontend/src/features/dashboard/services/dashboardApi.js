import { apiClient } from "../../../services/apiClients";

export const dashboardApi = {
    // Projects
    getMyProjects: () => apiClient.get('/projects/my-projects'),
    getProjectDetail: (id) => apiClient.get(`/projects/${id}`),
    updateProject: (id, data) => apiClient.put(`/projects/${id}`, data),
    deleteProject: (id) => apiClient.delete(`/projects/${id}`),

    // Members
    getProjectMembers: (projectId) => apiClient.get(`/projects/${projectId}/members`),
    addMember: (projectId, userId, role = 'none') =>
        apiClient.post(`/projects/${projectId}/members`, { userId, role }),
    updateMemberRole: (projectId, userId, role) =>
        apiClient.put(`/projects/${projectId}/members/${userId}`, { role }),
    removeMember: (projectId, userId) =>
        apiClient.delete(`/projects/${projectId}/members/${userId}`),

    // Tasks
    getMyTasks: () => apiClient.get('/tasks/my-tasks'),
    getTaskById: (taskId) => apiClient.get(`/tasks/${taskId}`),
    createTask: (data) => apiClient.post('/tasks', data),
    updateTask: (taskId, data) => apiClient.put(`/tasks/${taskId}`, data),
    deleteTask: (taskId) => apiClient.delete(`/tasks/${taskId}`),

    // Documents
    getProjectDocuments: (projectId) => apiClient.get(`/projects/${projectId}/documents`),
    uploadDocument: (projectId, formData) =>
        apiClient.post(`/projects/${projectId}/documents`, formData),
    updateDocument: (projectId, documentId, data) =>
        apiClient.put(`/projects/${projectId}/documents/${documentId}`, data),
    deleteDocument: (projectId, documentId) =>
        apiClient.delete(`/projects/${projectId}/documents/${documentId}`),

    // Reviews
    createReview: (data) => apiClient.post('/reviews', data),
    getUserReviews: (userId) => apiClient.get(`/reviews/user/${userId}`),
    updateReview: (reviewId, data) => apiClient.post(`/reviews/${reviewId}`, data),
    deleteReview: (reviewId) => apiClient.delete(`/reviews/${reviewId}`),

    // Applications
    getMyProjectApplications: () => apiClient.get('/applications/my-projects'),
    updateApplicationStatus: (applicationId, status) =>
        apiClient.put(`/applications/${applicationId}/status`, { status }),
    deleteApplication: (applicationId) =>
        apiClient.delete(`/applications/${applicationId}`),
};
