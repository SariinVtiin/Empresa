// API Service
const API = {
    baseUrl: '/api',
    
    getToken() {
        return localStorage.getItem('token');
    },
    
    setToken(token) {
        localStorage.setItem('token', token);
    },
    
    removeToken() {
        localStorage.removeItem('token');
    },
    
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return headers;
    },
    
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        
        const config = {
            headers: this.getHeaders(),
            ...options
        };
        
        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                if (response.status === 401 && data.code === 'TOKEN_EXPIRED') {
                    this.removeToken();
                    window.location.reload();
                    return;
                }
                
                throw new Error(data.error || 'Erro na requisição');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
    
    // Auth
    auth: {
        login: (email, password) => API.post('/auth/login', { email, password }),
        verify2FA: (tempToken, code) => API.post('/auth/verify-2fa', { tempToken, code }),
        setup2FA: () => API.get('/auth/setup-2fa'),
        activate2FA: (code) => API.post('/auth/activate-2fa', { code }),
        me: () => API.get('/auth/me'),
        logout: () => API.post('/auth/logout', {})
    },
    
    // Companies
    companies: {
        list: () => API.get('/companies'),
        get: (id) => API.get(`/companies/${id}`),
        create: (data) => API.post('/companies', data),
        update: (id, data) => API.put(`/companies/${id}`, data),
        delete: (id) => API.delete(`/companies/${id}`),
        createFolder: (companyId, data) => API.post(`/companies/${companyId}/folders`, data)
    },
    
    // Passwords
    passwords: {
        list: (filters = {}) => {
            const params = new URLSearchParams();
            
            if (filters.company_id) params.append('company_id', filters.company_id);
            if (filters.folder_id) params.append('folder_id', filters.folder_id);
            if (filters.tag_id) params.append('tag_id', filters.tag_id);
            if (filters.search) params.append('search', filters.search);
            if (filters.limit) params.append('limit', filters.limit);
            
            const query = params.toString();
            return API.get(`/passwords${query ? '?' + query : ''}`);
        },
        get: (id) => API.get(`/passwords/${id}`),
        reveal: (id) => API.get(`/passwords/${id}/reveal`),
        create: (data) => API.post('/passwords', data),
        update: (id, data) => API.put(`/passwords/${id}`, data),
        delete: (id) => API.delete(`/passwords/${id}`),
        trash: () => API.get('/passwords/trash'),
        restore: (id) => API.post(`/passwords/${id}/restore`, {}),
        permanentDelete: (id) => API.delete(`/passwords/${id}/permanent`)
    },
    
    // Users
    users: {
        list: () => API.get('/users'),
        get: (id) => API.get(`/users/${id}`),
        create: (data) => API.post('/users', data),
        update: (id, data) => API.put(`/users/${id}`, data),
        delete: (id) => API.delete(`/users/${id}`)
    },
    
    // Tags
    tags: {
        list: () => API.get('/tags'),
        get: (id) => API.get(`/tags/${id}`),
        create: (data) => API.post('/tags', data),
        update: (id, data) => API.put(`/tags/${id}`, data),
        delete: (id) => API.delete(`/tags/${id}`)
    },
    
    // Stats
    stats: () => API.get('/stats'),
    
    // Logs
    logs: (filters = {}) => {
        const params = new URLSearchParams();
        if (filters.limit) params.append('limit', filters.limit);
        if (filters.event_type) params.append('event_type', filters.event_type);
        if (filters.user_id) params.append('user_id', filters.user_id);
        
        const query = params.toString();
        return API.get(`/logs${query ? '?' + query : ''}`);
    }
};