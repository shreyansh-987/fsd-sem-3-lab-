/**
 * Centralized API Service for ASTRAM Frontend
 * 
 * Communicates with backend Express API (Port 5001)
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Maps HTTP status codes to user-friendly messages
 */
function getStatusMessage(status, data) {
  if (data?.error?.message) return data.error.message;
  if (typeof data?.error === 'string') return data.error;
  if (data?.message) return data.message;

  switch (status) {
    case 400: return 'Invalid request parameters or malformed data.';
    case 401: return 'Authentication required.';
    case 403: return 'Access denied.';
    case 404: return 'Dataset, report, or resource not found.';
    case 409: return 'Resource conflict.';
    case 413: return 'Uploaded file is too large (maximum limit is 25 MB).';
    case 429: return 'Too many requests. Please wait a moment before retrying.';
    case 500: return 'Internal analytics processing error.';
    case 503: return 'ASTRAM backend service is temporarily unavailable.';
    default: return `Request failed with status ${status}.`;
  }
}

/**
 * Generic fetch wrapper with JSON parsing and centralized error handling
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (config.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage = getStatusMessage(response.status, data);
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      error.code = data?.error?.code || `HTTP_${response.status}`;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      const networkErr = new Error('ASTRAM backend is temporarily offline or unreachable.');
      networkErr.status = 503;
      networkErr.code = 'NETWORK_ERROR';
      throw networkErr;
    }
    console.warn(`[ASTRAM API] Request to ${endpoint} failed:`, err.message);
    throw err;
  }
}

export const api = {
  /**
   * Health Check: GET /api/health
   */
  async getHealth() {
    return request('/health');
  },

  /**
   * Get Tasks: GET /api/tasks
   */
  async getTasks() {
    return request('/tasks');
  },

  /**
   * Get Task by ID: GET /api/tasks/:id
   */
  async getTaskById(id) {
    return request(`/tasks/${id}`);
  },

  /**
   * Create Task: POST /api/tasks
   */
  async createTask(userRequest, context = {}) {
    return request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ userRequest, context })
    });
  },

  /**
   * Execute Task: POST /api/tasks/:id/execute
   */
  async executeTask(id, context = {}) {
    return request(`/tasks/${id}/execute`, {
      method: 'POST',
      body: JSON.stringify({ context })
    });
  },

  /**
   * Files: GET /api/files
   */
  async getFiles() {
    return request('/files');
  },

  /**
   * Upload File: POST /api/files/upload
   */
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    return request('/files/upload', {
      method: 'POST',
      body: formData
    });
  },

  /**
   * Get Dataset Profile: GET /api/files/:id/profile
   */
  async getFileProfile(id) {
    return request(`/files/${id}/profile`);
  },

  /**
   * Delete File: DELETE /api/files/:id
   */
  async deleteFile(id) {
    return request(`/files/${id}`, {
      method: 'DELETE'
    });
  },

  /**
   * Global Analytics: GET /api/analytics
   */
  async getAnalytics(fileId = null) {
    if (fileId) {
      return request(`/analytics/${fileId}`);
    }
    return request('/analytics');
  },

  /**
   * Dataset Specific Analytics: GET /api/analytics/:fileId
   */
  async getDatasetAnalytics(fileId) {
    return request(`/analytics/${fileId}`);
  },

  /**
   * Chart Data Slice: GET /api/analytics/:fileId/chart?...
   */
  async getChartData(fileId, options = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(options).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        queryParams.append(key, val);
      }
    });
    const queryString = queryParams.toString();
    return request(`/analytics/${fileId}/chart${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Insights: GET /api/analytics/:fileId/insights
   */
  async getInsights(fileId) {
    return request(`/analytics/${fileId}/insights`);
  },

  /**
   * Dashboard Stats: GET /api/analytics/stats
   */
  async getDashboardStats() {
    return request('/analytics/stats');
  },

  /**
   * Activities: GET /api/analytics/activities
   */
  async getActivities() {
    return request('/analytics/activities');
  },

  /**
   * Reports: GET /api/reports
   */
  async getReports() {
    return request('/reports');
  },

  /**
   * Get Report by ID: GET /api/reports/:id
   */
  async getReportById(id) {
    return request(`/reports/${id}`);
  },

  /**
   * Create Report: POST /api/reports
   */
  async createReport(reportData) {
    return request('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData)
    });
  },

  /**
   * Generate & Download PDF directly: POST /api/reports/pdf
   */
  async generateReportPdf(reportData) {
    const url = `${API_BASE_URL}/reports/pdf`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reportData)
    });

    if (!response.ok) {
      throw new Error(`Failed to generate PDF: ${response.statusText}`);
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `ASTRAM_Report_${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    return true;
  },

  /**
   * Download Report by ID: GET /api/reports/:id/download
   */
  async downloadReport(id, format = 'pdf') {
    const url = `${API_BASE_URL}/reports/${id}/download?format=${format}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to download report: ${response.statusText}`);
    }

    if (format === 'json') {
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `astram-report-${id}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      return data;
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `ASTRAM_Report_${id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    return true;
  },

  /**
   * Delete Report: DELETE /api/reports/:id
   */
  async deleteReport(id) {
    return request(`/reports/${id}`, {
      method: 'DELETE'
    });
  },

  /**
   * Demo Mode: Seed Sample Dataset: POST /api/demo/seed
   */
  async seedDemoData() {
    return request('/demo/seed', {
      method: 'POST'
    });
  },

  /**
   * Demo Mode: Reset Demo Data: POST /api/demo/reset
   */
  async resetDemoData() {
    return request('/demo/reset', {
      method: 'POST'
    });
  },

  /**
   * Demo Mode: Get Status: GET /api/demo/status
   */
  async getDemoStatus() {
    return request('/demo/status');
  }
};

export default api;
