// API İşlemleri Sınıfı
class APIService {
    constructor() {
        this.baseURL = CONFIG.API.BASE_URL;
        this.token = localStorage.getItem('auth_token');
    }

    // HTTP İstek Gönderici
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { 'Authorization': `Bearer ${this.token}` })
            },
            timeout: CONFIG.API.TIMEOUT
        };

        const requestOptions = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), requestOptions.timeout);
            
            const response = await fetch(url, {
                ...requestOptions,
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);

            if (!response.ok) {
                if (response.status === 401) {
                    this.handleUnauthorized();
                }
                throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            return { success: true, data };
        } catch (error) {
            console.error('API Request Failed:', error);
            return { success: false, error: error.message };
        }
    }

    // Kimlik Doğrulama İşlemleri
    async login(email, password) {
        const result = await this.request(CONFIG.API.ENDPOINTS.AUTH + '/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (result.success && result.data.token) {
            this.token = result.data.token;
            localStorage.setItem('auth_token', this.token);
            localStorage.setItem('user_data', JSON.stringify(result.data.user));
        }

        return result;
    }

    async logout() {
        await this.request(CONFIG.API.ENDPOINTS.AUTH + '/logout', {
            method: 'POST'
        });
        
        this.token = null;
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        window.location.href = '/login.html';
    }

    async register(userData) {
        return await this.request(CONFIG.API.ENDPOINTS.AUTH + '/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    // Ürün İşlemleri
    async getProducts(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = `${CONFIG.API.ENDPOINTS.PRODUCTS}${queryParams ? `?${queryParams}` : ''}`;
        return await this.request(endpoint);
    }

    async getProduct(id) {
        return await this.request(`${CONFIG.API.ENDPOINTS.PRODUCTS}/${id}`);
    }

    async createProduct(productData) {
        return await this.request(CONFIG.API.ENDPOINTS.PRODUCTS, {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    }

    async updateProduct(id, productData) {
        return await this.request(`${CONFIG.API.ENDPOINTS.PRODUCTS}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    }

    async deleteProduct(id) {
        return await this.request(`${CONFIG.API.ENDPOINTS.PRODUCTS}/${id}`, {
            method: 'DELETE'
        });
    }

    // Sipariş İşlemleri
    async getOrders(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = `${CONFIG.API.ENDPOINTS.ORDERS}${queryParams ? `?${queryParams}` : ''}`;
        return await this.request(endpoint);
    }

    async createOrder(orderData) {
        return await this.request(CONFIG.API.ENDPOINTS.ORDERS, {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    }

    async updateOrderStatus(orderId, status) {
        return await this.request(`${CONFIG.API.ENDPOINTS.ORDERS}/${orderId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    }

    // Kullanıcı İşlemleri
    async getUsers(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = `${CONFIG.API.ENDPOINTS.USERS}${queryParams ? `?${queryParams}` : ''}`;
        return await this.request(endpoint);
    }

    async getUserProfile() {
        return await this.request(`${CONFIG.API.ENDPOINTS.USERS}/profile`);
    }

    async updateUserProfile(userData) {
        return await this.request(`${CONFIG.API.ENDPOINTS.USERS}/profile`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
    }

    // Admin İşlemleri
    async getDashboardStats() {
        return await this.request(`${CONFIG.API.ENDPOINTS.ADMIN}/dashboard`);
    }

    async getSystemLogs(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = `${CONFIG.API.ENDPOINTS.ADMIN}/logs${queryParams ? `?${queryParams}` : ''}`;
        return await this.request(endpoint);
    }

    // Dosya Yükleme
    async uploadFile(file, folder = 'products') {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        const response = await fetch(`${this.baseURL}/upload`, {
            method: 'POST',
            headers: {
                ...(this.token && { 'Authorization': `Bearer ${this.token}` })
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Upload failed: ${response.statusText}`);
        }

        return await response.json();
    }

    // Yetkisiz Erişim Durumu
    handleUnauthorized() {
        this.logout();
        alert('Oturumunuzun süresi dolmuş. Lütfen tekrar giriş yapın.');
    }

    // Token Kontrolü
    isAuthenticated() {
        return !!this.token;
    }

    // Kullanıcı Rolü Kontrolü
    getUserRole() {
        const userData = localStorage.getItem('user_data');
        if (userData) {
            const user = JSON.parse(userData);
            return user.role || 'user';
        }
        return null;
    }

    isAdmin() {
        return this.getUserRole() === 'admin';
    }
}

// Genel API servisi instance'ı
const api = new APIService();

// Offline durumda geçici veri depolama
class OfflineStorage {
    constructor() {
        this.queue = JSON.parse(localStorage.getItem('offline_queue')) || [];
    }

    addToQueue(request) {
        this.queue.push({
            ...request,
            timestamp: Date.now(),
            id: Math.random().toString(36).substr(2, 9)
        });
        localStorage.setItem('offline_queue', JSON.stringify(this.queue));
    }

    async processQueue() {
        if (!navigator.onLine) return;

        const pending = [...this.queue];
        this.queue = [];
        localStorage.setItem('offline_queue', JSON.stringify(this.queue));

        for (const request of pending) {
            try {
                await api.request(request.endpoint, request.options);
                console.log(`Offline request processed: ${request.id}`);
            } catch (error) {
                console.error(`Failed to process offline request: ${request.id}`, error);
                this.addToQueue(request); // Tekrar kuyruğa ekle
            }
        }
    }
}

const offlineStorage = new OfflineStorage();

// Online/Offline durumu takibi
window.addEventListener('online', () => {
    console.log('Connection restored. Processing offline queue...');
    offlineStorage.processQueue();
});

window.addEventListener('offline', () => {
    console.log('Connection lost. Requests will be queued.');
});