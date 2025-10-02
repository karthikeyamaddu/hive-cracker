// Utility functions

export class Utils {
  /**
   * Show a status message to the user
   * @param {string} message - The message to display
   * @param {string} type - The type of message (success, error, warning, info)
   * @param {number} duration - How long to show the message (ms)
   */
  static showStatus(message, type = 'info', duration = 5000) {
    // Remove existing status messages
    const existingStatus = document.querySelectorAll('.status');
    existingStatus.forEach(el => el.remove());

    // Create new status element
    const statusEl = document.createElement('div');
    statusEl.className = `status ${type}`;
    statusEl.textContent = message;
    
    // Add to DOM
    document.body.appendChild(statusEl);
    
    // Auto-remove after duration
    setTimeout(() => {
      if (statusEl.parentNode) {
        statusEl.remove();
      }
    }, duration);
  }

  /**
   * Show loading state on an element
   * @param {HTMLElement} element - Element to show loading on
   */
  static showLoading(element) {
    if (!element) return;
    
    element.classList.add('loading');
    element.disabled = true;
    
    // Add spinner if it's a button
    if (element.tagName === 'BUTTON') {
      const spinner = document.createElement('span');
      spinner.className = 'spinner';
      spinner.setAttribute('data-loading-spinner', 'true');
      element.prepend(spinner);
    }
  }

  /**
   * Hide loading state on an element
   * @param {HTMLElement} element - Element to hide loading on
   */
  static hideLoading(element) {
    if (!element) return;
    
    element.classList.remove('loading');
    element.disabled = false;
    
    // Remove spinner
    const spinner = element.querySelector('[data-loading-spinner]');
    if (spinner) {
      spinner.remove();
    }
  }

  /**
   * Safely parse JSON with fallback
   * @param {string} jsonString - JSON string to parse
   * @param {*} fallback - Fallback value if parsing fails
   * @returns {*} Parsed JSON or fallback
   */
  static safeJsonParse(jsonString, fallback = null) {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      console.warn('Failed to parse JSON:', error);
      return fallback;
    }
  }

  /**
   * Format JSON for display
   * @param {*} obj - Object to format
   * @returns {string} Formatted JSON string
   */
  static formatJson(obj) {
    try {
      return JSON.stringify(obj, null, 2);
    } catch (error) {
      return String(obj);
    }
  }

  /**
   * Debounce function calls
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} Debounced function
   */
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Throttle function calls
   * @param {Function} func - Function to throttle
   * @param {number} limit - Time limit in milliseconds
   * @returns {Function} Throttled function
   */
  static throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  /**
   * Copy text to clipboard
   * @param {string} text - Text to copy
   * @returns {Promise<boolean>} Success status
   */
  static async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        document.execCommand('copy');
        textArea.remove();
        return true;
      } catch (err) {
        textArea.remove();
        return false;
      }
    }
  }

  /**
   * Validate form data
   * @param {Object} data - Form data to validate
   * @param {Object} rules - Validation rules
   * @returns {Object} Validation result
   */
  static validateForm(data, rules) {
    const errors = {};
    let isValid = true;

    for (const [field, rule] of Object.entries(rules)) {
      const value = data[field];
      
      if (rule.required && (!value || value.trim() === '')) {
        errors[field] = `${field} is required`;
        isValid = false;
        continue;
      }
      
      if (rule.minLength && value && value.length < rule.minLength) {
        errors[field] = `${field} must be at least ${rule.minLength} characters`;
        isValid = false;
      }
      
      if (rule.maxLength && value && value.length > rule.maxLength) {
        errors[field] = `${field} must be no more than ${rule.maxLength} characters`;
        isValid = false;
      }
      
      if (rule.pattern && value && !rule.pattern.test(value)) {
        errors[field] = rule.message || `${field} format is invalid`;
        isValid = false;
      }
    }

    return { isValid, errors };
  }

  /**
   * Get form data as object
   * @param {HTMLFormElement} form - Form element
   * @returns {Object} Form data
   */
  static getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    
    for (const [key, value] of formData.entries()) {
      data[key] = value;
    }
    
    return data;
  }

  /**
   * Set form data from object
   * @param {HTMLFormElement} form - Form element
   * @param {Object} data - Data to set
   */
  static setFormData(form, data) {
    for (const [key, value] of Object.entries(data)) {
      const field = form.querySelector(`[name="${key}"]`);
      if (field) {
        field.value = value;
      }
    }
  }

  /**
   * Format file size
   * @param {number} bytes - Size in bytes
   * @returns {string} Formatted size
   */
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Format date
   * @param {Date|string} date - Date to format
   * @returns {string} Formatted date
   */
  static formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  }
}