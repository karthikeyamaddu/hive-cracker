// UI management and DOM manipulation

import { Utils } from './utils.js';

export class UIManager {
  constructor() {
    this.panels = new Map();
    this.init();
  }

  /**
   * Initialize UI manager
   */
  init() {
    this.registerPanels();
    this.bindGlobalEvents();
  }

  /**
   * Register response panels
   */
  registerPanels() {
    const panelIds = [
      'login-response',
      'logout-response', 
      'primary-response',
      'extracted-details',
      'problem-details',
      'submission-result'
    ];

    panelIds.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        this.panels.set(id, element);
      }
    });
  }

  /**
   * Bind global UI events
   */
  bindGlobalEvents() {
    // Clear all button
    const clearBtn = document.getElementById('clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearAllPanels());
    }

    // Accordion functionality
    this.initAccordions();
    
    // Form validation
    this.initFormValidation();
  }

  /**
   * Initialize accordion components
   */
  initAccordions() {
    const accordions = document.querySelectorAll('.accordion-header');
    accordions.forEach(header => {
      header.addEventListener('click', () => {
        const accordion = header.closest('.accordion');
        const isActive = accordion.classList.contains('active');
        
        // Close all accordions
        document.querySelectorAll('.accordion').forEach(acc => {
          acc.classList.remove('active');
        });
        
        // Toggle current accordion
        if (!isActive) {
          accordion.classList.add('active');
        }
      });
    });
  }

  /**
   * Initialize form validation
   */
  initFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
      const inputs = form.querySelectorAll('input, textarea');
      inputs.forEach(input => {
        input.addEventListener('blur', () => this.validateField(input));
        input.addEventListener('input', Utils.debounce(() => this.validateField(input), 500));
      });
    });
  }

  /**
   * Validate individual form field
   * @param {HTMLElement} field - Form field to validate
   */
  validateField(field) {
    const value = field.value.trim();
    const isRequired = field.hasAttribute('required');
    const minLength = field.getAttribute('minlength');
    const maxLength = field.getAttribute('maxlength');
    
    // Remove existing validation classes
    field.classList.remove('is-valid', 'is-invalid');
    
    // Required field validation
    if (isRequired && !value) {
      this.showFieldError(field, 'This field is required');
      return false;
    }
    
    // Length validation
    if (minLength && value.length < parseInt(minLength)) {
      this.showFieldError(field, `Minimum ${minLength} characters required`);
      return false;
    }
    
    if (maxLength && value.length > parseInt(maxLength)) {
      this.showFieldError(field, `Maximum ${maxLength} characters allowed`);
      return false;
    }
    
    // Field is valid
    this.showFieldSuccess(field);
    return true;
  }

  /**
   * Show field validation error
   * @param {HTMLElement} field - Form field
   * @param {string} message - Error message
   */
  showFieldError(field, message) {
    field.classList.add('is-invalid');
    
    let errorEl = field.parentNode.querySelector('.field-error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'field-error';
      field.parentNode.appendChild(errorEl);
    }
    
    errorEl.textContent = message;
    errorEl.style.color = 'var(--error-color)';
    errorEl.style.fontSize = 'var(--font-size-sm)';
    errorEl.style.marginTop = 'var(--spacing-xs)';
  }

  /**
   * Show field validation success
   * @param {HTMLElement} field - Form field
   */
  showFieldSuccess(field) {
    field.classList.add('is-valid');
    
    const errorEl = field.parentNode.querySelector('.field-error');
    if (errorEl) {
      errorEl.remove();
    }
  }

  /**
   * Update panel content
   * @param {string} panelId - Panel ID
   * @param {*} content - Content to display
   * @param {string} type - Content type (json, text, html)
   */
  updatePanel(panelId, content, type = 'json') {
    const panel = this.panels.get(panelId);
    if (!panel) {
      console.warn(`Panel ${panelId} not found`);
      return;
    }

    let displayContent;
    
    switch (type) {
      case 'json':
        displayContent = Utils.formatJson(content);
        break;
      case 'html':
        panel.innerHTML = content;
        return;
      case 'text':
      default:
        displayContent = String(content);
        break;
    }
    
    panel.textContent = displayContent;
    
    // Add animation
    panel.style.opacity = '0';
    setTimeout(() => {
      panel.style.opacity = '1';
    }, 50);
  }

  /**
   * Clear all response panels
   */
  clearAllPanels() {
    this.panels.forEach(panel => {
      panel.textContent = '';
    });
    
    // Clear status messages
    const statusElements = document.querySelectorAll('.status');
    statusElements.forEach(el => el.remove());
    
    // Hide token display
    const tokenDisplay = document.getElementById('token-display');
    if (tokenDisplay) {
      tokenDisplay.style.display = 'none';
    }
    
    Utils.showStatus('✅ All panels cleared', 'success', 2000);
  }

  /**
   * Show progress indicator
   * @param {HTMLElement} container - Container element
   * @param {number} progress - Progress percentage (0-100)
   */
  showProgress(container, progress = null) {
    let progressEl = container.querySelector('.progress');
    
    if (!progressEl) {
      progressEl = document.createElement('div');
      progressEl.className = 'progress';
      
      const progressBar = document.createElement('div');
      progressBar.className = 'progress-bar';
      progressEl.appendChild(progressBar);
      
      container.appendChild(progressEl);
    }
    
    const progressBar = progressEl.querySelector('.progress-bar');
    
    if (progress !== null) {
      progressBar.style.width = `${Math.max(0, Math.min(100, progress))}%`;
      progressEl.classList.remove('progress-indeterminate');
    } else {
      progressEl.classList.add('progress-indeterminate');
    }
  }

  /**
   * Hide progress indicator
   * @param {HTMLElement} container - Container element
   */
  hideProgress(container) {
    const progressEl = container.querySelector('.progress');
    if (progressEl) {
      progressEl.remove();
    }
  }

  /**
   * Create and show modal
   * @param {string} title - Modal title
   * @param {string} content - Modal content
   * @param {Array} buttons - Modal buttons
   */
  showModal(title, content, buttons = []) {
    // Remove existing modal
    const existingModal = document.querySelector('.modal');
    if (existingModal) {
      existingModal.remove();
    }

    // Create modal
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-backdrop"></div>
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h3>${title}</h3>
            <button class="modal-close" aria-label="Close">&times;</button>
          </div>
          <div class="modal-body">
            ${content}
          </div>
          <div class="modal-footer">
            ${buttons.map(btn => `
              <button class="btn ${btn.class || 'btn-outline'}" data-action="${btn.action}">
                ${btn.text}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Add to DOM
    document.body.appendChild(modal);

    // Bind events
    const closeBtn = modal.querySelector('.modal-close');
    const backdrop = modal.querySelector('.modal-backdrop');
    
    const closeModal = () => modal.remove();
    
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    
    // Handle button clicks
    const actionButtons = modal.querySelectorAll('[data-action]');
    actionButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.target.getAttribute('data-action');
        if (action === 'close') {
          closeModal();
        }
        // Emit custom event for other actions
        modal.dispatchEvent(new CustomEvent('modal-action', {
          detail: { action, button: btn }
        }));
      });
    });

    return modal;
  }

  /**
   * Create toast notification
   * @param {string} message - Toast message
   * @param {string} type - Toast type
   * @param {number} duration - Display duration
   */
  showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Position toast
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.zIndex = 'var(--z-tooltip)';
    toast.style.padding = 'var(--spacing-md)';
    toast.style.borderRadius = 'var(--border-radius)';
    toast.style.boxShadow = 'var(--shadow-lg)';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'transform var(--transition-base)';
    
    // Add to DOM
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto remove
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  /**
   * Get panel element
   * @param {string} panelId - Panel ID
   * @returns {HTMLElement} Panel element
   */
  getPanel(panelId) {
    return this.panels.get(panelId);
  }

  /**
   * Check if panel exists
   * @param {string} panelId - Panel ID
   * @returns {boolean} Panel exists
   */
  hasPanel(panelId) {
    return this.panels.has(panelId);
  }
}