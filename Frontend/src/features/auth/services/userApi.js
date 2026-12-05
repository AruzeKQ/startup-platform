import { apiClient } from "../../../services/apiClients";

export const userApi = {
    getMe: () => apiClient.get('/users/me'),
    updateProfile: (data) => apiClient.put('/users/me', data),
    changePassword: (data) => apiClient.put('/users/me/password', data),
    deleteAccount: () => apiClient.delete('/users/me'),
};
