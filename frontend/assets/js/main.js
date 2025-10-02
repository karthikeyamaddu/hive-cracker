// Main application entry point

import { APIClient } from './api.js';
import { AuthManager } from './auth.js';
import { UIManager } from './ui.js';
import { Utils } from './utils.js';

class HiveApp {
  constructor() {
    this.apiClient = new APIClient();
    this.authManager = new AuthManager(this.apiClient);
    this.uiManager = new UIManager();
    
    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.onDOMReady());
    } else {
      this.onDOMReady();
    }
  }

  /**
   * Handle DOM ready event
   */
  onDOMReady() {
    console.log('🚀 Hive App initializing...');
    
    // Initialize managers
    this.authManager.init();
    this.uiManager.init();
    
    // Bind application events
    this.bindEvents();
    
    console.log('✅ Hive App initialized successfully');
  }

  /**
   * Bind application-level events
   */
  bindEvents() {
    // Primary contest button
    const primaryBtn = document.getElementById('primary-btn');
    if (primaryBtn) {
      primaryBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handlePrimaryContest();
      });
    }

    // Extract details button
    const extractBtn = document.getElementById('extract-btn');
    if (extractBtn) {
      extractBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleExtractDetails();
      });
    }

    // Fetch problems button
    const fetchBtn = document.getElementById('fetch-btn');
    if (fetchBtn) {
      fetchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleFetchProblems();
      });
    }

    // Submit solution button
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
      submitBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleSubmitSolution();
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault();
            if (this.authManager.isAuthenticated()) {
              this.handlePrimaryContest();
            } else {
              this.authManager.handleLogin();
            }
            break;
          case 'k':
            e.preventDefault();
            this.uiManager.clearAllPanels();
            break;
        }
      }
    });
  }

  /**
   * Handle primary contest data fetching
   */
  async handlePrimaryContest() {
    if (!this.authManager.isAuthenticated()) {
      Utils.showStatus('❌ Please login first', 'error');
      return;
    }

    const primaryBtn = document.getElementById('primary-btn');
    const cookiesInput = document.getElementById('cookies');
    const contestSlugInput = document.getElementById('contest-slug');

    const params = {
      token: this.authManager.getToken(),
      username: this.authManager.getUsername(),
      cookies: cookiesInput?.value || '',
      contestSlug: contestSlugInput?.value || 'smart-interviews-primary'
    };

    try {
      Utils.showLoading(primaryBtn);
      
      const result = await this.apiClient.fetchPrimaryContest(params);
      
      this.uiManager.updatePanel('primary-response', result);

      if (result.data?.status) {
        Utils.showStatus('✅ Primary contest data fetched!', 'success');
      } else {
        Utils.showStatus('❌ Primary contest failed', 'error');
      }
    } catch (error) {
      Utils.showStatus(`❌ Error: ${error.message}`, 'error');
      this.uiManager.updatePanel('primary-response', `Error: ${error.message}`, 'text');
    } finally {
      Utils.hideLoading(primaryBtn);
    }
  }

  /**
   * Handle problem details extraction
   */
  handleExtractDetails() {
    const primaryResponse = this.uiManager.getPanel('primary-response');
    
    if (!primaryResponse || !primaryResponse.textContent) {
      Utils.showStatus('❌ No primary contest data to extract from', 'error');
      return;
    }

    try {
      const responseData = Utils.safeJsonParse(primaryResponse.textContent);
      const problems = responseData?.data?.data?.contestData?.problems || [];

      if (problems.length === 0) {
        this.uiManager.updatePanel('extracted-details', 'No problems found in the response', 'text');
        return;
      }

      let extractedText = `Found ${problems.length} problems:\n\n`;

      problems.forEach((problem, index) => {
        extractedText += `${index + 1}. ID: ${problem._id || 'N/A'}\n`;
        extractedText += `   Title: ${problem.title || 'N/A'}\n`;
        extractedText += `   Slug: ${problem.slug || 'N/A'}\n`;
        extractedText += `   Score: ${problem.score || 'N/A'}/${problem.maxScore || 'N/A'}\n`;
        extractedText += `   Order: ${problem.order || 'N/A'}\n`;
        extractedText += `   Solved: ${problem.solved ? 'Yes' : 'No'}\n`;
        extractedText += `   Verdict: ${problem.verdict || 'N/A'}\n`;
        extractedText += `   Success Rate: ${problem.successRate || 'N/A'}%\n\n`;
      });

      this.uiManager.updatePanel('extracted-details', extractedText, 'text');
      Utils.showStatus('✅ Details extracted successfully!', 'success');

    } catch (error) {
      this.uiManager.updatePanel('extracted-details', `Error parsing response: ${error.message}`, 'text');
      Utils.showStatus('❌ Failed to extract details', 'error');
    }
  }

  /**
   * Handle problem fetching
   */
  async handleFetchProblems() {
    if (!this.authManager.isAuthenticated()) {
      Utils.showStatus('❌ Please login first', 'error');
      return;
    }

    const primaryResponse = this.uiManager.getPanel('primary-response');
    if (!primaryResponse || !primaryResponse.textContent) {
      Utils.showStatus('❌ No primary contest data. Click Primary Contest first.', 'error');
      return;
    }

    const fetchBtn = document.getElementById('fetch-btn');
    const cookiesInput = document.getElementById('cookies');
    const contestSlugInput = document.getElementById('contest-slug');

    try {
      const responseData = Utils.safeJsonParse(primaryResponse.textContent);
      const problems = responseData?.data?.data?.contestData?.problems || [];

      if (problems.length === 0) {
        Utils.showStatus('❌ No problems found to fetch', 'error');
        return;
      }

      const first5Slugs = problems.slice(0, 5).map(p => p.slug);

      const params = {
        token: this.authManager.getToken(),
        username: this.authManager.getUsername(),
        cookies: cookiesInput?.value || '',
        slugs: first5Slugs,
        contestSlug: contestSlugInput?.value || 'smart-interviews-primary'
      };

      Utils.showLoading(fetchBtn);
      
      const result = await this.apiClient.fetchProblems(params);
      
      this.uiManager.updatePanel('problem-details', result);

      Utils.showStatus(`✅ Fetched details for ${first5Slugs.length} problems!`, 'success');

    } catch (error) {
      this.uiManager.updatePanel('problem-details', `Error: ${error.message}`, 'text');
      Utils.showStatus(`❌ Error: ${error.message}`, 'error');
    } finally {
      Utils.hideLoading(fetchBtn);
    }
  }

  /**
   * Handle solution submission
   */
  async handleSubmitSolution() {
    if (!this.authManager.isAuthenticated()) {
      Utils.showStatus('❌ Please login first', 'error');
      return;
    }

    const submitBtn = document.getElementById('submit-btn');
    const codeInput = document.getElementById('code-input');
    const problemSlugInput = document.getElementById('problem-slug');
    const contestSlugInput = document.getElementById('contest-slug');
    const cookiesInput = document.getElementById('cookies');

    if (!codeInput || !problemSlugInput) {
      Utils.showStatus('❌ Code input or problem slug not found', 'error');
      return;
    }

    const code = codeInput.value.trim();
    const problemSlug = problemSlugInput.value.trim();

    if (!code) {
      Utils.showStatus('❌ Please enter code to submit', 'error');
      codeInput.focus();
      return;
    }

    if (!problemSlug) {
      Utils.showStatus('❌ Please enter problem slug', 'error');
      problemSlugInput.focus();
      return;
    }

    const params = {
      token: this.authManager.getToken(),
      username: this.authManager.getUsername(),
      cookies: cookiesInput?.value || '',
      code: code,
      problemSlug: problemSlug,
      contestSlug: contestSlugInput?.value || 'smart-interviews-primary'
    };

    try {
      Utils.showLoading(submitBtn);
      
      const result = await this.apiClient.submitSolution(params);
      
      this.uiManager.updatePanel('submission-result', result);

      Utils.showStatus('✅ Solution submitted and result fetched!', 'success');

    } catch (error) {
      this.uiManager.updatePanel('submission-result', `Error: ${error.message}`, 'text');
      Utils.showStatus(`❌ Submission failed: ${error.message}`, 'error');
    } finally {
      Utils.hideLoading(submitBtn);
    }
  }

  /**
   * Get application instance
   * @returns {HiveApp} Application instance
   */
  static getInstance() {
    if (!HiveApp.instance) {
      HiveApp.instance = new HiveApp();
    }
    return HiveApp.instance;
  }
}

// Initialize application
const app = HiveApp.getInstance();

// Export for global access
window.HiveApp = app;

// Export modules for potential external use
export { APIClient, AuthManager, UIManager, Utils };