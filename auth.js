// Kimlik Doğrulama ve Yetkilendirme Sistemi
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.permissions = {};
        this.sessionTimeout = null;
        this.init();
    }

    init() {
        this.loadUserSession();
        this.setupSessionTimeout();
        this.checkPagePermissions();
    }

    // Kullanıcı Oturumu Yükle
    loadUserSession() {
        const token = localStorage.getItem('auth_token');
        const userData = localStorage.getItem('user_data');
        
        if (token && userData) {
            try {
                this.currentUser = JSON.parse(userData);
                this.loadUserPermissions();
                this.updateUIForUser();
            } catch (error) {
                console.error('Session data corrupted:', error);
                this.logout();
            }
        }
    }

    // Kullanıcı Girişi
    async login(email, password) {
        try {
            // Geçici olarak yerel doğrulama (gerçek API bağlanana kadar)
            const result = await this.mockLogin(email, password);
            
            if (result.success) {
                this.currentUser = result.user;
                localStorage.setItem('auth_token', result.token);
                localStorage.setItem('user_data', JSON.stringify(result.user));
                
                this.loadUserPermissions();
                this.setupSessionTimeout();
                this.updateUIForUser();
                
                // Giriş sonrası yönlendirme
                let redirectUrl = localStorage.getItem('redirect_after_login');
                localStorage.removeItem('redirect_after_login');
                
                // Admin kullanıcısı ise otomatik olarak admin paneline yönlendir
                if (this.currentUser.role === 'admin') {
                    redirectUrl = '/admin.html';
                } else if (!redirectUrl) {
                    redirectUrl = '/';
                }
                
                window.location.href = redirectUrl;
                
                return { success: true, message: 'Giriş başarılı!' };
            } else {
                return { success: false, message: result.message };
            }
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'Giriş yapılırken bir hata oluştu.' };
        }
    }

    // Geçici Mock Login (Backend hazır olana kadar)
    async mockLogin(email, password) {
        // Simüle edilmiş gecikme
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const users = [
            {
                id: 1,
                email: 'admin@tazeciftlik.com',
                password: 'admin123',
                name: 'Admin User',
                role: 'admin',
                permissions: ['all']
            },
            {
                id: 2,
                email: 'manager@tazeciftlik.com',
                password: 'manager123',
                name: 'Mağaza Müdürü',
                role: 'manager',
                permissions: ['products.read', 'products.write', 'orders.read', 'orders.write']
            },
            {
                id: 3,
                email: 'user@test.com',
                password: 'user123',
                name: 'Test Kullanıcı',
                role: 'user',
                permissions: ['orders.read']
            }
        ];

        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            const { password, ...userWithoutPassword } = user;
            return {
                success: true,
                user: userWithoutPassword,
                token: `mock_token_${user.id}_${Date.now()}`
            };
        } else {
            return {
                success: false,
                message: 'Geçersiz email veya şifre!'
            };
        }
    }

    // Kullanıcı Çıkışı
    logout() {
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }
        
        this.currentUser = null;
        this.permissions = {};
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        
        // Çıkış sonrası ana sayfaya yönlendir
        window.location.href = '/';
    }

    // Kullanıcı Yetkilerini Yükle
    loadUserPermissions() {
        if (this.currentUser) {
            this.permissions = {};
            this.currentUser.permissions.forEach(permission => {
                if (permission === 'all') {
                    this.permissions['all'] = true;
                } else {
                    this.permissions[permission] = true;
                }
            });
        }
    }

    // Yetki Kontrolü
    hasPermission(permission) {
        return this.permissions['all'] === true || this.permissions[permission] === true;
    }

    isAdmin() {
        return this.currentUser?.role === 'admin';
    }

    isManager() {
        return this.currentUser?.role === 'manager' || this.isAdmin();
    }

    isLoggedIn() {
        return !!this.currentUser;
    }

    // Sayfa Yetki Kontrolü
    checkPagePermissions() {
        const currentPage = window.location.pathname;
        
        // Admin sayfaları kontrolü
        if (currentPage.includes('/admin/')) {
            if (!this.isLoggedIn()) {
                localStorage.setItem('redirect_after_login', currentPage);
                window.location.href = '/login.html';
                return false;
            }
            
            if (!this.isAdmin() && !this.isManager()) {
                alert('Bu sayfaya erişim yetkiniz yok!');
                window.location.href = '/';
                return false;
            }
        }
        
        return true;
    }

    // Kullanıcı Arayüzünü Güncelle
    updateUIForUser() {
        if (!this.currentUser) return;

        // Kullanıcı adını göster
        const userNameElements = document.querySelectorAll('[data-user-name]');
        userNameElements.forEach(el => {
            el.textContent = this.currentUser.name;
        });

        // Kullanıcı rolüne göre menü öğelerini göster/gizle
        const adminElements = document.querySelectorAll('[data-admin-only]');
        adminElements.forEach(el => {
            el.style.display = this.isAdmin() ? 'block' : 'none';
        });

        const managerElements = document.querySelectorAll('[data-manager-only]');
        managerElements.forEach(el => {
            el.style.display = this.isManager() ? 'block' : 'none';
        });

        // Giriş/Çıkış butonlarını güncelle
        const loginElements = document.querySelectorAll('[data-login-required]');
        const logoutElements = document.querySelectorAll('[data-logout-required]');
        
        loginElements.forEach(el => {
            el.style.display = this.isLoggedIn() ? 'none' : 'block';
        });
        
        logoutElements.forEach(el => {
            el.style.display = this.isLoggedIn() ? 'block' : 'none';
        });
    }

    // Oturum Zaman Aşımı Ayarla
    setupSessionTimeout() {
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }

        if (this.isLoggedIn()) {
            this.sessionTimeout = setTimeout(() => {
                alert('Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.');
                this.logout();
            }, CONFIG.SECURITY.SESSION_TIMEOUT);
        }
    }

    // Şifre Sıfırlama (Mock)
    async requestPasswordReset(email) {
        // Simüle edilmiş gecikme
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Gerçek uygulamada email gönderilir
        console.log(`Password reset email sent to: ${email}`);
        return {
            success: true,
            message: 'Şifre sıfırlama bağlantısı email adresinize gönderildi.'
        };
    }

    // Kullanıcı Kaydı (Mock)
    async register(userData) {
        // Simüle edilmiş gecikme
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Basit validasyon
        if (!userData.email || !userData.password || !userData.name) {
            return {
                success: false,
                message: 'Tüm alanları doldurunuz.'
            };
        }

        if (userData.password.length < 6) {
            return {
                success: false,
                message: 'Şifre en az 6 karakter olmalıdır.'
            };
        }

        // Gerçek uygulamada veritabanına kaydedilir
        console.log('User registered:', userData);
        return {
            success: true,
            message: 'Kayıt başarılı! Giriş yapabilirsiniz.'
        };
    }

    // Profil Güncelleme
    async updateProfile(userData) {
        try {
            // Gerçek API çağrısı yapılacak
            // const result = await api.updateUserProfile(userData);
            
            // Geçici mock
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Mevcut kullanıcı bilgilerini güncelle
            this.currentUser = { ...this.currentUser, ...userData };
            localStorage.setItem('user_data', JSON.stringify(this.currentUser));
            this.updateUIForUser();
            
            return {
                success: true,
                message: 'Profil başarıyla güncellendi.'
            };
        } catch (error) {
            console.error('Profile update error:', error);
            return {
                success: false,
                message: 'Profil güncellenirken bir hata oluştu.'
            };
        }
    }

    // Aktivite İzleme
    trackActivity() {
        if (this.isLoggedIn()) {
            const activity = {
                userId: this.currentUser.id,
                action: 'page_view',
                page: window.location.pathname,
                timestamp: new Date().toISOString()
            };
            
            // Aktiviteyi yerel depolamaya kaydet (sonra API'ye gönderilecek)
            let activities = JSON.parse(localStorage.getItem('user_activities')) || [];
            activities.push(activity);
            
            // Son 100 aktiviteyi tut
            if (activities.length > 100) {
                activities = activities.slice(-100);
            }
            
            localStorage.setItem('user_activities', JSON.stringify(activities));
        }
    }
}

// Global Auth Manager Instance
const auth = new AuthManager();

// Sayfa yüklendiğinde aktiviteyi takip et
document.addEventListener('DOMContentLoaded', () => {
    auth.trackActivity();
});

// Utility Functions
function requireAuth() {
    if (!auth.isLoggedIn()) {
        localStorage.setItem('redirect_after_login', window.location.pathname);
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

function requireAdmin() {
    if (!requireAuth()) return false;
    
    if (!auth.isAdmin()) {
        alert('Bu sayfaya erişim yetkiniz yok!');
        window.location.href = '/';
        return false;
    }
    return true;
}

function requireManager() {
    if (!requireAuth()) return false;
    
    if (!auth.isManager()) {
        alert('Bu sayfaya erişim yetkiniz yok!');
        window.location.href = '/';
        return false;
    }
    return true;
}