import { getApiUrl, getAuthHeaders } from '../config/config';

// Authentication service for handling user login, registration, and token management

class AuthService {
  constructor() {
    this.token = null;
    this.refreshToken = null;
    this.user = null;
  }

  /**
   * User login
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<{success: boolean, user: object, token: string}>}
   */
  async login(email, password) {
    try {
      const response = await fetch(getApiUrl('/auth/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();
      
      // Store tokens and user data
      this.token = data.token;
      this.refreshToken = data.refreshToken;
      this.user = data.user;

      // Store in localStorage for persistence
      await this.storeTokens(data.token, data.refreshToken);
      await this.storeUser(data.user);

      return {
        success: true,
        user: data.user,
        token: data.token,
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * User registration
   * @param {object} userData - User registration data
   * @returns {Promise<{success: boolean, user: object, token: string}>}
   */
  async register(userData) {
    try {
      const response = await fetch(getApiUrl('/auth/register'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      const data = await response.json();
      
      // Store tokens and user data
      this.token = data.token;
      this.refreshToken = data.refreshToken;
      this.user = data.user;

      await this.storeTokens(data.token, data.refreshToken);
      await this.storeUser(data.user);

      return {
        success: true,
        user: data.user,
        token: data.token,
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      if (this.token) {
        await fetch(getApiUrl('/auth/logout'), {
          method: 'POST',
          headers: getAuthHeaders(this.token),
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call success
      await this.clearTokens();
      this.token = null;
      this.refreshToken = null;
      this.user = null;
    }
  }

  /**
   * Refresh access token
   * @returns {Promise<string|null>} - New token or null if failed
   */
  async refreshAccessToken() {
    try {
      if (!this.refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(getApiUrl('/auth/refresh'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: this.refreshToken,
        }),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      this.token = data.token;
      
      await this.storeToken(data.token);
      return data.token;
    } catch (error) {
      console.error('Token refresh error:', error);
      await this.clearTokens();
      this.token = null;
      this.refreshToken = null;
      this.user = null;
      return null;
    }
  }

  /**
   * Get current authenticated user
   * @returns {object|null} - User data or null
   */
  getCurrentUser() {
    return this.user;
  }

  /**
   * Get current access token
   * @returns {string|null} - Access token or null
   */
  getToken() {
    return this.token;
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} - Authentication status
   */
  isAuthenticated() {
    return !!this.token;
  }

  /**
   * Store tokens in secure storage
   * @param {string} token - Access token
   * @param {string} refreshToken - Refresh token
   */
  async storeTokens(token, refreshToken) {
    try {
      // In a real app, use secure storage like AsyncStorage or Keychain
      localStorage.setItem('auth_token', token);
      localStorage.setItem('refresh_token', refreshToken);
    } catch (error) {
      console.error('Error storing tokens:', error);
    }
  }

  /**
   * Store user data
   * @param {object} user - User data
   */
  async storeUser(user) {
    try {
      localStorage.setItem('user_data', JSON.stringify(user));
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  }

  /**
   * Clear stored tokens
   */
  async clearTokens() {
    try {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_data');
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  /**
   * Initialize auth service from stored data
   */
  async initialize() {
    try {
      const token = localStorage.getItem('auth_token');
      const refreshToken = localStorage.getItem('refresh_token');
      const userData = localStorage.getItem('user_data');

      if (token && refreshToken && userData) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.user = JSON.parse(userData);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error initializing auth:', error);
      return false;
    }
  }
}

// Export singleton instance
export const authService = new AuthService();

// Export class for testing or multiple instances
export { AuthService };

export default authService;
