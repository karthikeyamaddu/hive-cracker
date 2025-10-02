// Authentication management

import { Utils } from './utils.js';

export class AuthManager {
  constructor(apiClient) {
    this.apiClient = apiClient;
    this.token = '';
    this.username = 'karthikeya_mv';
    this.tokenDisplay = null;
  }

  /**
   * Initialize authentication manager
   */
  init() {
    this.tokenDisplay = document.getElementById('token-display');
    this.bindEvents();
  }

  /**
   * Bind authentication events
   */
  bindEvents() {
    // Login form submission
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
      loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleLogin();
      });
    }

    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleLogout();
      });
    }

    // Manual token input
    const useTokenBtn = document.getElementById('use-token-btn');
    if (useTokenBtn) {
      useTokenBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleManualToken();
      });
    }

    // Copy token button
    const copyTokenBtn = document.getElementById('copy-token-btn');
    if (copyTokenBtn) {
      copyTokenBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleCopyToken();
      });
    }

    // Password visibility toggle
    const passwordToggle = document.getElementById('password-toggle');
    if (passwordToggle) {
      passwordToggle.addEventListener('click', (e) => {
        e.preventDefault();
        this.togglePasswordVisibility();
      });
    }
  }

  /**
   * Handle login process
   */
  async handleLogin() {
    const loginBtn = document.getElementById('login-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const recaptchaInput = document.getElementById('recaptcha');
    const loginResponse = document.getElementById('login-response');

    if (!usernameInput || !passwordInput || !recaptchaInput) {
      Utils.showStatus('Login form elements not found', 'error');
      return;
    }

    const credentials = {
      username: usernameInput.value.trim(),
      password: passwordInput.value.trim(),
      recaptcha: recaptchaInput.value.trim()
    };

    // Validate inputs
    if (!credentials.username || !credentials.password) {
      Utils.showStatus('Username and password are required', 'error');
      return;
    }

    try {
      Utils.showLoading(loginBtn);
      
      const result = await this.apiClient.login(credentials);
      
      if (loginResponse) {
        loginResponse.textContent = Utils.formatJson(result);
      }

      // Check if login was successful
      if (result.data?.status && result.data?.data?.token) {
        this.token = result.data.data.token;
        this.username = result.data.data.username || this.username;
        
        this.showToken();
        Utils.showStatus('✅ Login successful!', 'success');
        
        // Clear password field for security
        passwordInput.value = '';
      } else {
        Utils.showStatus('❌ Login failed', 'error');
      }
    } catch (error) {
      Utils.showStatus(`❌ Login error: ${error.message}`, 'error');
      if (loginResponse) {
        loginResponse.textContent = `Error: ${error.message}`;
      }
    } finally {
      Utils.hideLoading(loginBtn);
    }
  }

  /**
   * Handle logout process
   */
  async handleLogout() {
    if (!this.token) {
      Utils.showStatus('❌ No token available', 'error');
      return;
    }

    const logoutBtn = document.getElementById('logout-btn');
    const logoutResponse = document.getElementById('logout-response');

    try {
      Utils.showLoading(logoutBtn);
      
      const result = await this.apiClient.logout(this.token, this.username);
      
      if (logoutResponse) {
        logoutResponse.textContent = Utils.formatJson(result);
      }

      if (result.data?.status) {
        this.clearToken();
        Utils.showStatus('✅ Logout successful!', 'success');
      } else {
        Utils.showStatus('❌ Logout failed', 'error');
      }
    } catch (error) {
      Utils.showStatus(`❌ Logout error: ${error.message}`, 'error');
      if (logoutResponse) {
        logoutResponse.textContent = `Error: ${error.message}`;
      }
    } finally {
      Utils.hideLoading(logoutBtn);
    }
  }

  /**
   * Handle manual token input
   */
  handleManualToken() {
    const manualTokenInput = document.getElementById('manual-token');
    
    if (!manualTokenInput) {
      Utils.showStatus('❌ Manual token input not found', 'error');
      return;
    }

    const manualToken = manualTokenInput.value.trim();
    
    if (!manualToken) {
      Utils.showStatus('❌ Enter a token first', 'error');
      return;
    }

    this.token = manualToken;
    this.showToken();
    manualTokenInput.value = '';
    Utils.showStatus('✅ Manual token set!', 'success');
  }

  /**
   * Handle copy token to clipboard
   */
  async handleCopyToken() {
    if (!this.token) {
      Utils.showStatus('❌ No token to copy', 'error');
      return;
    }

    const success = await Utils.copyToClipboard(`Token ${this.token}`);
    
    if (success) {
      Utils.showStatus('✅ Token copied to clipboard!', 'success');
    } else {
      Utils.showStatus('❌ Failed to copy token', 'error');
    }
  }

  /**
   * Show token in UI
   */
  showToken() {
    if (this.tokenDisplay) {
      this.tokenDisplay.textContent = `Token: ${this.token}`;
      this.tokenDisplay.style.display = 'block';
    }
  }

  /**
   * Clear token from UI and memory
   */
  clearToken() {
    this.token = '';
    if (this.tokenDisplay) {
      this.tokenDisplay.style.display = 'none';
      this.tokenDisplay.textContent = '';
    }
  }

  /**
   * Get current token
   * @returns {string} Current auth token
   */
  getToken() {
    return this.token;
  }

  /**
   * Get current username
   * @returns {string} Current username
   */
  getUsername() {
    return this.username;
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return !!this.token;
  }

  /**
   * Set token programmatically
   * @param {string} token - Auth token
   * @param {string} username - Username
   */
  setToken(token, username = null) {
    this.token = token;
    if (username) {
      this.username = username;
    }
    this.showToken();
  }

  /**
   * Toggle password visibility
   */
  togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('password-toggle');
    
    if (!passwordInput || !passwordToggle) {
      return;
    }

    const isPassword = passwordInput.type === 'password';
    
    // Toggle input type
    passwordInput.type = isPassword ? 'text' : 'password';
    
    // Update button icon and aria-label
    passwordToggle.textContent = isPassword ? '🙈' : '👁️';
    passwordToggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    passwordToggle.setAttribute('title', isPassword ? 'Hide password' : 'Show password');
    
    // Brief focus indication
    passwordToggle.style.color = 'var(--primary-color)';
    setTimeout(() => {
      passwordToggle.style.color = '';
    }, 200);
  }
}