const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const TOKEN_KEY = 'quickcrewToken';

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

// Every request goes through here, so the token and error handling live in one place
async function request(path, { method = 'GET', body } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(data.error || 'Something went wrong. Please try again.');
        error.status = response.status;
        error.details = data.errors || [error.message];
        throw error;
    }

    return data;
}

export const signUp = (userData) => request('/auth/signup', { method: 'POST', body: userData });
export const signIn = (email, password) => request('/auth/login', { method: 'POST', body: { email, password } });
export const fetchCurrentUser = () => request('/auth/me');
export const fetchJobs = () => request('/jobs');
export const fetchMyJobs = () => request('/jobs/mine');
export const createJob = (jobData) => request('/jobs', { method: 'POST', body: jobData });
export const claimSpot = (jobId) => request(`/jobs/${jobId}/claim`, { method: 'POST' });
export const reviewClaim = (claimId, action) => request(`/claims/${claimId}`, { method: 'PATCH', body: { action } });
export const searchBusinesses = (term) => request(`/businesses?search=${encodeURIComponent(term)}`);
export const fetchFollowing = () => request('/businesses/following');
export const followBusiness = (businessId) => request(`/businesses/${businessId}/follow`, { method: 'POST' });
export const unfollowBusiness = (businessId) => request(`/businesses/${businessId}/follow`, { method: 'DELETE' });
export const fetchNotifications = () => request('/notifications');
export const markNotificationsRead = () => request('/notifications/read', { method: 'POST' });
export const cancelClaim = (claimId) => request(`/claims/${claimId}/cancel`, { method: 'POST' });