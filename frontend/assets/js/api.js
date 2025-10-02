// API communication layer

export class APIClient {
  constructor() {
    this.baseURL = '';
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  /**
   * Make HTTP request
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Response data
   */
  async request(method, endpoint, data = null, options = {}) {
    const config = {
      method: method.toUpperCase(),
      headers: { ...this.defaultHeaders, ...options.headers },
      ...options
    };

    if (data && ['POST', 'PUT', 'PATCH'].includes(config.method)) {
      config.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(endpoint, config);
      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return responseData;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async get(endpoint, options = {}) {
    return this.request('GET', endpoint, null, options);
  }

  /**
   * POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async post(endpoint, data, options = {}) {
    return this.request('POST', endpoint, data, options);
  }

  /**
   * PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async put(endpoint, data, options = {}) {
    return this.request('PUT', endpoint, data, options);
  }

  /**
   * DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, null, options);
  }

  /**
   * Login to Hive platform
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} Login response
   */
  async login(credentials) {
    return this.post('/login', {
      username: credentials.username,
      password: credentials.password,
      confirmNewSession: false,
      recaptcha: credentials.recaptcha
    });
  }

  /**
   * Logout from Hive platform
   * @param {string} token - Auth token
   * @param {string} username - Username
   * @returns {Promise<Object>} Logout response
   */
  async logout(token, username) {
    return this.put('/logout', { token, username });
  }

  /**
   * Fetch primary contest data
   * @param {Object} params - Request parameters
   * @returns {Promise<Object>} Contest data
   */
  async fetchPrimaryContest(params) {
    return this.post('/primary', {
      token: params.token,
      username: params.username,
      cookies: params.cookies,
      contestSlug: params.contestSlug
    });
  }

  /**
   * Fetch problem details
   * @param {Object} params - Request parameters
   * @returns {Promise<Object>} Problem details
   */
  async fetchProblems(params) {
    return this.post('/fetch-problems', {
      token: params.token,
      username: params.username,
      cookies: params.cookies,
      slugs: params.slugs,
      contestSlug: params.contestSlug
    });
  }

  /**
   * Submit solution
   * @param {Object} params - Submission parameters
   * @returns {Promise<Object>} Submission result
   */
  async submitSolution(params) {
    return this.post('/submit', {
      token: params.token,
      username: params.username,
      cookies: params.cookies,
      code: params.code,
      problemSlug: params.problemSlug,
      contestSlug: params.contestSlug
    });
  }

  /**
   * Handle API errors
   * @param {Error} error - Error object
   * @returns {Object} Formatted error response
   */
  handleError(error) {
    console.error('API Error:', error);
    
    return {
      success: false,
      error: error.message || 'An unexpected error occurred',
      timestamp: new Date().toISOString()
    };
  }
}