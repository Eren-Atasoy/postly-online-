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
    this.clearStorage();
  },

  clearStorage() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  // Get user data from localStorage
  getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  // Get fresh user data from server
  async getCurrentUser() {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${this.getToken()}`
        }
      });
      // Update localStorage with fresh data
      localStorage.setItem("user", JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      // If server request fails, return cached data
      return this.getUser();
    }
  },

  getToken() {
    return localStorage.getItem("token");
  },

  // Check if user has a valid token
  isAuthenticated() {
    const token = this.getToken();
    return token !== null && token !== undefined && token !== '';
  },

  // Check if token is expired (basic check by decoding JWT)
  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;

    try {
      // Decode JWT payload (simple base64 decode)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      
      // Check if token has expired (exp claim)
      return payload.exp && payload.exp < currentTime;
    } catch (error) {
      // If we can't decode the token, consider it expired
      console.error('Error decoding token:', error);
      return true;
    }
  },

  // Get subscription limits
  async getSubscriptionLimits() {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/subscription`, {
        headers: {
          Authorization: `Bearer ${this.getToken()}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Failed to get subscription limits:', error);
      // Return default free plan limits if request fails
      return {
        monthlyTweets: 500,
        usedTweets: 0,
        remainingTweets: 500,
        planName: "Free Plan"
      };
    }
  },

  // Utility method to check if user needs to authenticate
  needsAuthentication() {
    return !this.isAuthenticated() || this.isTokenExpired();
  }
};

export default authService;