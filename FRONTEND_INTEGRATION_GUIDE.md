# Postly.CoreAPI Frontend Entegrasyon Rehberi

## 📋 Proje Özeti

Postly, kullanıcıların Twitter hesaplarını bağlayarak zamanlanmış tweet paylaşabilecekleri bir SaaS platformudur. Bu dokümanda frontend geliştirme için gereken tüm bilgiler yer almaktadır.

## 🏗️ Backend Mimarisi

### Fiyatlandırma Planları

```json
{
  "Free": {
    "price": 0,
    "monthlyTweets": 500,
    "features": ["Basic scheduling", "App account posting"]
  },
  "Basic": {
    "price": 200,
    "monthlyTweets": 50000,
    "features": ["Twitter account connection", "Unlimited scheduling"]
  },
  "Pro": {
    "price": 5000,
    "monthlyTweets": 300000,
    "features": ["Priority support", "Advanced analytics", "Full API access"]
  }
}
```

## 🔗 API Endpoint'leri

### Base URL

- **Development**: `https://localhost:7055/api`
- **Production**: `https://your-domain.com/api`

### Authentication Endpoints

#### 1. Kullanıcı Kaydı

```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "confirmPassword": "SecurePassword123"
}
```

**Response (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresAt": "2024-01-10T12:00:00Z",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "subscriptionPlan": "Free",
    "createdAt": "2024-01-09T12:00:00Z",
    "subscriptionLimits": {
      "monthlyTweets": 500,
      "usedTweets": 0,
      "remainingTweets": 500,
      "planName": "Free Plan"
    }
  }
}
```

#### 2. Kullanıcı Girişi

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePassword123"
}
```

**Response:** Aynı format (register ile aynı)

### User Management Endpoints

#### 3. Kullanıcı Profili

```http
GET /api/users/me
Authorization: Bearer {token}
```

#### 4. Subscription Limitleri

```http
GET /api/users/subscription-limits
Authorization: Bearer {token}
```

### Twitter Integration Endpoints

#### 5. Twitter Bağlantısı Başlat

```http
GET /api/twitter/connect
Authorization: Bearer {token}
```

**Response:**

```json
{
  "authUrl": "https://api.twitter.com/oauth/authenticate?oauth_token=...",
  "message": "Twitter hesabınızı bağlamak için bu URL'i kullanın",
  "instructions": "Yeni pencerede açılacak, authorize ettikten sonra otomatik bağlanacak"
}
```

#### 6. Twitter Callback İşleme

```http
POST /api/twitter/callback
Content-Type: application/json
Authorization: Bearer {token}

{
  "oauthToken": "oauth_token_from_callback",
  "oauthVerifier": "oauth_verifier_from_callback"
}
```

#### 7. Twitter Bağlantı Durumu

```http
GET /api/twitter/status
Authorization: Bearer {token}
```

**Response:**

```json
{
  "isConnected": true,
  "twitterUsername": "@johndoe",
  "twitterDisplayName": "John Doe",
  "connectedAt": "2024-01-09T12:00:00Z",
  "totalTweetsPosted": 25
}
```

#### 8. Twitter Bağlantısını Kes

```http
DELETE /api/twitter/disconnect
Authorization: Bearer {token}
```

### Tweet Management Endpoints

#### 9. Tweet Zamanla

```http
POST /api/tweets/schedule
Content-Type: application/json
Authorization: Bearer {token}

{
  "content": "Bu bir zamanlanmış tweet! 🚀",
  "scheduledFor": "2024-01-10T15:30:00Z",
  "mediaUrls": ["https://example.com/image1.jpg"],
  "isThread": false,
  "threadOrder": null
}
```

**Response:**

```json
{
  "id": 123,
  "content": "Bu bir zamanlanmış tweet! 🚀",
  "scheduledFor": "2024-01-10T15:30:00Z",
  "status": "Scheduled",
  "createdAt": "2024-01-09T12:00:00Z",
  "mediaUrls": ["https://example.com/image1.jpg"],
  "isThread": false,
  "threadOrder": null
}
```

#### 10. Kullanıcının Tweet'lerini Getir

```http
GET /api/tweets/my?page=1&pageSize=20
Authorization: Bearer {token}
```

#### 11. Belirli Tweet'i Getir

```http
GET /api/tweets/{id}
Authorization: Bearer {token}
```

#### 12. Tweet Güncelle

```http
PUT /api/tweets/{id}
Content-Type: application/json
Authorization: Bearer {token}

{
  "content": "Güncellenmiş tweet içeriği",
  "scheduledFor": "2024-01-10T16:00:00Z"
}
```

#### 13. Tweet Sil

```http
DELETE /api/tweets/{id}
Authorization: Bearer {token}
```

## 🎨 Frontend Geliştirme Önerileri

### 1. Teknoloji Stack Önerileri

- **React**: Modern hook'lar ile
- **Vue.js**: Composition API ile
- **Next.js**: Full-stack framework
- **State Management**: Redux Toolkit, Zustand, Pinia
- **HTTP Client**: Axios, SWR, React Query

### 2. Sayfa Yapısı Önerisi

```
/
├── /auth
│   ├── /login
│   └── /register
├── /dashboard
│   ├── /overview (stats, recent tweets)
│   ├── /schedule (tweet oluşturma)
│   ├── /tweets (tweet listesi)
│   └── /settings
├── /twitter
│   ├── /connect
│   └── /callback
├── /pricing
└── /profile
```

### 3. React Örnek Kod

#### Authentication Service

```javascript
// services/authService.js
import axios from "axios";

const API_BASE_URL = "https://localhost:7055/api";

const authService = {
  async register(userData) {
    const response = await axios.post(
      `${API_BASE_URL}/auth/register`,
      userData
    );
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async login(credentials) {
    const response = await axios.post(
      `${API_BASE_URL}/auth/login`,
      credentials
    );
    if (response.data.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem("user"));
  },

  getToken() {
    return localStorage.getItem("token");
  },
};

export default authService;
```

#### HTTP Interceptor

```javascript
// utils/httpClient.js
import axios from "axios";
import authService from "../services/authService";

const httpClient = axios.create({
  baseURL: "https://localhost:7055/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
httpClient.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authService.logout();
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

export default httpClient;
```

#### Tweet Service

```javascript
// services/tweetService.js
import httpClient from "../utils/httpClient";

const tweetService = {
  async scheduleTweet(tweetData) {
    const response = await httpClient.post("/tweets/schedule", tweetData);
    return response.data;
  },

  async getMyTweets(page = 1, pageSize = 20) {
    const response = await httpClient.get(
      `/tweets/my?page=${page}&pageSize=${pageSize}`
    );
    return response.data;
  },

  async updateTweet(id, updates) {
    const response = await httpClient.put(`/tweets/${id}`, updates);
    return response.data;
  },

  async deleteTweet(id) {
    await httpClient.delete(`/tweets/${id}`);
  },
};

export default tweetService;
```

#### Twitter Integration Service

```javascript
// services/twitterService.js
import httpClient from "../utils/httpClient";

const twitterService = {
  async getConnectUrl() {
    const response = await httpClient.get("/twitter/connect");
    return response.data;
  },

  async handleCallback(oauthToken, oauthVerifier) {
    const response = await httpClient.post("/twitter/callback", {
      oauthToken,
      oauthVerifier,
    });
    return response.data;
  },

  async getConnectionStatus() {
    const response = await httpClient.get("/twitter/status");
    return response.data;
  },

  async disconnect() {
    await httpClient.delete("/twitter/disconnect");
  },
};

export default twitterService;
```

### 4. Örnek React Components

#### Login Component

```jsx
// components/auth/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await authService.login(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Giriş başarısız");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit}>
        <h2>Giriş Yap</h2>

        {error && <div className="error">{error}</div>}

        <input
          type="email"
          placeholder="E-posta"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />

        <input
          type="password"
          placeholder="Şifre"
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>
      </form>
    </div>
  );
};

export default Login;
```

#### Tweet Scheduler Component

```jsx
// components/tweets/TweetScheduler.jsx
import React, { useState } from "react";
import tweetService from "../../services/tweetService";

const TweetScheduler = () => {
  const [formData, setFormData] = useState({
    content: "",
    scheduledFor: "",
    mediaUrls: [],
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await tweetService.scheduleTweet(formData);
      alert("Tweet başarıyla zamanlandı!");
      setFormData({ content: "", scheduledFor: "", mediaUrls: [] });
    } catch (err) {
      alert("Hata: " + (err.response?.data?.message || "Tweet zamanlanamadı"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tweet-scheduler">
      <h3>Tweet Zamanla</h3>

      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="Tweet içeriğinizi yazın... (280 karakter)"
          value={formData.content}
          onChange={(e) =>
            setFormData({ ...formData, content: e.target.value })
          }
          maxLength={280}
          required
        />

        <input
          type="datetime-local"
          value={formData.scheduledFor}
          onChange={(e) =>
            setFormData({ ...formData, scheduledFor: e.target.value })
          }
          min={new Date().toISOString().slice(0, 16)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Zamanlanıyor..." : "Tweet Zamanla"}
        </button>
      </form>
    </div>
  );
};

export default TweetScheduler;
```

#### Twitter Connection Component

```jsx
// components/twitter/TwitterConnection.jsx
import React, { useState, useEffect } from "react";
import twitterService from "../../services/twitterService";

const TwitterConnection = () => {
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const status = await twitterService.getConnectionStatus();
      setConnectionStatus(status);
    } catch (err) {
      console.error("Connection status check failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      const { authUrl } = await twitterService.getConnectUrl();
      window.open(authUrl, "_blank", "width=600,height=600");
    } catch (err) {
      alert("Twitter bağlantısı başlatılamadı");
    }
  };

  const handleDisconnect = async () => {
    if (confirm("Twitter bağlantısını kesmek istediğinizden emin misiniz?")) {
      try {
        await twitterService.disconnect();
        setConnectionStatus({ isConnected: false });
      } catch (err) {
        alert("Bağlantı kesilemedi");
      }
    }
  };

  if (loading) return <div>Yükleniyor...</div>;

  return (
    <div className="twitter-connection">
      <h3>Twitter Bağlantısı</h3>

      {connectionStatus?.isConnected ? (
        <div className="connected-state">
          <p>✅ Twitter hesabınız bağlı</p>
          <p>
            Hesap: {connectionStatus.twitterDisplayName} (@
            {connectionStatus.twitterUsername})
          </p>
          <p>Toplam Tweet: {connectionStatus.totalTweetsPosted}</p>
          <button onClick={handleDisconnect} className="disconnect-btn">
            Bağlantıyı Kes
          </button>
        </div>
      ) : (
        <div className="disconnected-state">
          <p>❌ Twitter hesabınız bağlı değil</p>
          <p>Sınırsız tweet için Twitter hesabınızı bağlayın</p>
          <button onClick={handleConnect} className="connect-btn">
            Twitter'ı Bağla
          </button>
        </div>
      )}
    </div>
  );
};

export default TwitterConnection;
```

## 🔒 Güvenlik Notları

1. **Token Güvenliği**: JWT token'ları güvenli şekilde saklayın (localStorage veya httpOnly cookies)
2. **HTTPS**: Production'da mutlaka HTTPS kullanın
3. **CORS**: Backend'de frontend domain'inizi CORS'a ekleyin
4. **Input Validation**: Kullanıcı girişlerini frontend'de de validate edin
5. **Error Handling**: API hatalarını kullanıcı dostu mesajlarla gösterin

## 🚀 Deployment Notları

### Environment Variables

```env
# Production environment
REACT_APP_API_BASE_URL=https://your-api-domain.com/api
REACT_APP_TWITTER_CALLBACK_URL=https://your-frontend-domain.com/twitter/callback
```

### Twitter Callback Handling

Kullanıcı Twitter'dan authorize edildikten sonra frontend'inizin `/twitter/callback` sayfasında:

```javascript
// pages/TwitterCallback.jsx
import React, { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import twitterService from "../services/twitterService";

const TwitterCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      const oauthToken = searchParams.get("oauth_token");
      const oauthVerifier = searchParams.get("oauth_verifier");

      if (oauthToken && oauthVerifier) {
        try {
          await twitterService.handleCallback(oauthToken, oauthVerifier);
          alert("Twitter hesabınız başarıyla bağlandı!");
          navigate("/dashboard");
        } catch (err) {
          alert("Twitter bağlantısı başarısız");
          navigate("/dashboard");
        }
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return <div>Twitter bağlantısı işleniyor...</div>;
};

export default TwitterCallback;
```

## 📊 Dashboard Önerileri

Dashboard'da gösterilecek veriler:

- Kullanıcı istatistikleri (aylık tweet sayısı, kalan limit)
- Yaklaşan zamanlanmış tweet'ler
- Son gönderilen tweet'ler
- Twitter bağlantı durumu
- Subscription plan bilgileri

Bu rehber ile modern, kullanıcı dostu bir frontend geliştirebilirsiniz. API dokümantasyonu için Swagger UI'ı kullanabilirsiniz: `https://localhost:7000/swagger`
