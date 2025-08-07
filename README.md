# 🥛 Taze Çiftlik Yönetim Sistemi

Modern, dinamik e-ticaret ve admin paneli sistemi.

## 📋 Özellikler

### 🛒 E-Ticaret Özellikleri
- ✅ Dinamik ürün katalogu
- ✅ Gelişmiş arama ve filtreleme
- ✅ Akıllı sepet sistemi
- ✅ Çoklu sıralama seçenekleri
- ✅ LocalStorage ile veri kalıcılığı
- ✅ Responsive tasarım

### 🤖 AI Entegrasyonu
- ✅ Gemini AI tarif önerileri
- ✅ Yerel tarif veritabanı
- ✅ Graceful fallback sistemi
- ✅ Çok dilli destek (Türkçe)

### 👨‍💼 Admin Paneli
- ✅ Modern dashboard
- ✅ Ürün yönetimi
- ✅ Sipariş takibi
- ✅ Kullanıcı yönetimi
- ✅ Analitik raporlar
- ✅ Sistem ayarları

### 🔐 Güvenlik Sistemi
- ✅ JWT tabanlı kimlik doğrulama
- ✅ Rol bazlı yetkilendirme
- ✅ Oturum yönetimi
- ✅ Şifre sıfırlama
- ✅ Aktivite takibi

## 🚀 Hızlı Başlangıç

### 1. Projeyi İndirin
```bash
git clone https://github.com/taze-ciftlik/yonetim-sistemi.git
cd yonetim-sistemi
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Geliştirme Sunucusunu Başlatın
```bash
npm run serve
```

### 4. Tarayıcıda Açın
```
http://localhost:3000
```

## 🔧 Demo Hesaplar

### Admin Hesabı
- **Email:** admin@tazeciftlik.com
- **Şifre:** admin123
- **Yetkiler:** Tam yetki

### Mağaza Müdürü
- **Email:** manager@tazeciftlik.com
- **Şifre:** manager123
- **Yetkiler:** Ürün ve sipariş yönetimi

### Kullanıcı
- **Email:** user@test.com
- **Şifre:** user123
- **Yetkiler:** Sipariş görüntüleme

## 📁 Proje Yapısı

```
taze-ciftlik/
├── index.html          # Ana e-ticaret sayfası
├── admin.html          # Admin paneli
├── login.html          # Giriş sayfası
├── config.js           # Uygulama konfigürasyonu
├── api.js              # API işlemleri
├── auth.js             # Kimlik doğrulama
├── package.json        # NPM bağımlılıkları
└── README.md          # Proje dokümantasyonu
```

## 🛠️ Backend Entegrasyonu İçin Hazır Yapı

Sistem şu backend teknolojileri için hazır:

### Veritabanı
- **PostgreSQL** (önerilen)
- **MySQL**
- **MongoDB**

### Backend Framework
- **Node.js + Express**
- **Python + Django/FastAPI**
- **PHP + Laravel**

### API Endpoints

```javascript
// Ürün işlemleri
GET    /api/products           # Ürünleri listele
POST   /api/products           # Yeni ürün ekle
PUT    /api/products/:id       # Ürün güncelle
DELETE /api/products/:id       # Ürün sil

// Sipariş işlemleri
GET    /api/orders             # Siparişleri listele
POST   /api/orders             # Yeni sipariş oluştur
PUT    /api/orders/:id/status  # Sipariş durumu güncelle

// Kullanıcı işlemleri
POST   /api/auth/login         # Giriş yap
POST   /api/auth/logout        # Çıkış yap
POST   /api/auth/register      # Kayıt ol
GET    /api/users/profile      # Profil bilgileri

// Admin işlemleri
GET    /api/admin/dashboard    # Dashboard verileri
GET    /api/admin/logs         # Sistem logları
```

## 🔧 Konfigürasyon

### config.js Dosyası
```javascript
const CONFIG = {
    API: {
        BASE_URL: 'http://localhost:3000/api',
        TIMEOUT: 10000
    },
    DATABASE: {
        HOST: 'localhost',
        PORT: 5432,
        NAME: 'taze_ciftlik_db'
    }
    // ... diğer ayarlar
};
```

### Ortam Değişkenleri (.env)
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost/db
JWT_SECRET=your-secret-key
STRIPE_SECRET_KEY=sk_test_...
GEMINI_API_KEY=your-gemini-key
```

## 📱 Özellik Detayları

### Sepet Sistemi
- Ürün ekleme/çıkarma
- Miktar kontrolü
- Otomatik toplam hesaplama
- LocalStorage ile kalıcılık

### Arama ve Filtreleme
- Gerçek zamanlı arama
- Stok durumu filtresi
- Kategori bazlı filtreleme
- Çoklu sıralama seçenekleri

### AI Tarif Sistemi
- Gemini AI entegrasyonu
- Yerel tarif veritabanı
- Otomatik fallback
- Türkçe dil desteği

### Admin Paneli
- Dashboard istatistikleri
- Ürün CRUD işlemleri
- Sipariş yönetimi
- Kullanıcı yönetimi
- Sistem logları

## 🚀 Production Deploy

### Frontend Deploy (Netlify/Vercel)
```bash
npm run build
# Build klasörünü deploy edin
```

### Backend Deploy (Heroku/Railway)
```bash
# Heroku CLI ile
heroku create taze-ciftlik-api
git push heroku main
```

### Database Setup
```sql
-- PostgreSQL veritabanı oluşturma
CREATE DATABASE taze_ciftlik_db;

-- Temel tablolar
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INTEGER DEFAULT 0,
    category VARCHAR(100),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 📊 API Dökümantasyonu

### Authentication
```javascript
// Giriş yap
POST /api/auth/login
{
    "email": "admin@tazeciftlik.com",
    "password": "admin123"
}

// Yanıt
{
    "success": true,
    "token": "jwt-token-here",
    "user": {
        "id": 1,
        "name": "Admin User",
        "email": "admin@tazeciftlik.com",
        "role": "admin"
    }
}
```

### Products
```javascript
// Ürünleri listele
GET /api/products?category=peynir&search=beyaz

// Yanıt
{
    "success": true,
    "data": [
        {
            "id": 1,
            "name": "Ezine Beyaz Peynir",
            "price": 250.00,
            "stock": 45,
            "category": "peynir",
            "inStock": true
        }
    ]
}
```

## 🔍 Test Etme

### Manuel Test
1. Ana sayfayı açın: `http://localhost:3000`
2. Ürün arama ve filtreleme test edin
3. Sepete ürün ekleyin
4. Admin paneline giriş yapın: `/login.html`
5. Admin paneli özelliklerini test edin: `/admin.html`

### Demo Veriler
Sistem demo verilerle gelir:
- 8 farklı süt ürünü
- 3 kullanıcı rolü
- Hazır tarif veritabanı
- Mock API yanıtları

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Commit yapın (`git commit -am 'Yeni özellik eklendi'`)
4. Push yapın (`git push origin feature/yeni-ozellik`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📞 İletişim

- **Web:** https://tazeciftlik.com
- **Email:** info@tazeciftlik.com
- **GitHub:** https://github.com/taze-ciftlik

---

**Not:** Bu sistem production-ready bir yapıya sahiptir. Backend entegrasyonu için gerekli tüm altyapı hazır durumdadır.