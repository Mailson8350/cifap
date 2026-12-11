import axios from 'axios';

// Optional: set institution header globally if chosen by super admin UI later
const storedInst = localStorage.getItem('activeInstitutionId');

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

if (storedInst) {
    try {
        const id = JSON.parse(storedInst);
        if (id) api.defaults.headers.common['X-Institution-Id'] = String(id);
    } catch {}
}

// Interceptor para remover Content-Type quando for FormData
api.interceptors.request.use(
    (config) => {
        // Se o data for FormData, remover Content-Type para deixar o navegador definir o boundary
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para logging de debug
api.interceptors.response.use(
    (response) => {
        console.log('✅ API Response:', response.config.url, response.data);
        return response;
    },
    (error) => {
        console.error('❌ API Error:', error.config?.url, error.response?.data);
        return Promise.reject(error);
    }
);

export default api; 