// Uygulama Konfigürasyonu
const CONFIG = {
    // API Ayarları
    API: {
        BASE_URL: 'http://localhost:3000/api', // Backend URL'i buraya eklenecek
        ENDPOINTS: {
            PRODUCTS: '/products',
            USERS: '/users',
            ORDERS: '/orders',
            AUTH: '/auth',
            ADMIN: '/admin'
        },
        TIMEOUT: 10000
    },

    // Veritabanı Bağlantı Ayarları (Backend için hazır)
    DATABASE: {
        HOST: 'localhost',
        PORT: 5432,
        NAME: 'taze_ciftlik_db',
        USERNAME: 'admin',
        PASSWORD: 'password123'
    },

    // Uygulama Ayarları
    APP: {
        NAME: 'Taze Çiftlik Yönetim Sistemi',
        VERSION: '1.0.0',
        ADMIN_EMAIL: 'admin@tazeciftlik.com',
        PAGINATION_LIMIT: 20,
        UPLOAD_MAX_SIZE: '5MB'
    },

    // Güvenlik Ayarları
    SECURITY: {
        JWT_SECRET: 'taze_ciftlik_secret_key_2025',
        JWT_EXPIRE: '24h',
        BCRYPT_ROUNDS: 12,
        SESSION_TIMEOUT: 30 * 60 * 1000 // 30 dakika
    },

    // Ödeme Sistemi Ayarları
    PAYMENT: {
        STRIPE_PUBLIC_KEY: 'pk_test_...',
        STRIPE_SECRET_KEY: 'sk_test_...',
        CURRENCY: 'TRY',
        SHIPPING_COST: 25
    },

    // Email Ayarları
    EMAIL: {
        SMTP_HOST: 'smtp.gmail.com',
        SMTP_PORT: 587,
        SMTP_USER: 'noreply@tazeciftlik.com',
        SMTP_PASS: 'email_password'
    }
};

// Ortam değişkenlerine göre ayarları güncelle
if (typeof window !== 'undefined') {
    // Browser ortamı
    window.APP_CONFIG = CONFIG;
} else {
    // Node.js ortamı
    module.exports = CONFIG;
}