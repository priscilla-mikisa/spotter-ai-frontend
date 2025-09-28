import axios from 'axios';

/**
 * API service for communicating with Django backend
 * Handles all HTTP requests with proper error handling and logging
 */
class APIService {
  constructor() {
    // Create axios instance with base configuration
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'https://spotter-ai-backend.onrender.com/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(` API Request: ${config.method?.toUpperCase()} ${config.url}`, {
          data: config.data,
          params: config.params
        });
        return config;
      },
      (error) => {
        console.error(' API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging and error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.config.url}`, {
          status: response.status,
          data: response.data
        });
        return response;
      },
      (error) => {
        console.error('API Response Error:', {
          url: error.config?.url,
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
          data: error.response?.data
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get list of available drivers
   * @returns {Promise<Array>} List of drivers
   */
  async getDrivers() {
    try {
      const response = await this.client.get('/drivers/');
      return response.data.results || response.data;
    } catch (error) {
      console.error('Failed to get drivers:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get list of carriers
   * @returns {Promise<Array>} List of carriers
   */
  async getCarriers() {
    try {
      const response = await this.client.get('/carriers/');
      return response.data.results || response.data;
    } catch (error) {
      console.error('Failed to get carriers:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Create a new trip
   * @param {Object} tripData - Trip creation data
   * @returns {Promise<Object>} Created trip data
   */
  async createTrip(tripData) {
    try {
      console.log('Creating new trip:', tripData);
      const response = await this.client.post('/trips/', tripData);
      return response.data;
    } catch (error) {
      console.error('Failed to create trip:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get trip details by ID
   * @param {string} tripId - Trip ID
   * @returns {Promise<Object>} Trip details
   */
  async getTripDetails(tripId) {
    try {
      console.log(`Fetching trip details: ${tripId}`);
      const response = await this.client.get(`/trips/${tripId}/`);
      return response.data;
    } catch (error) {
      console.error(`Failed to get trip ${tripId}:`, error);
      throw this.handleError(error);
    }
  }

  /**
   * Calculate route for a trip
   * @param {string} tripId - Trip ID
   * @returns {Promise<Object>} Route calculation results
   */
  async calculateRoute(tripId) {
    try {
      console.log(`Calculating route for trip: ${tripId}`);
      const response = await this.client.post(`/trips/${tripId}/calculate_route/`);
      return response.data;
    } catch (error) {
      console.error(`Failed to calculate route for trip ${tripId}:`, error);
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors and return user-friendly messages
   * @param {Error} error - Axios error object
   * @returns {Error} Formatted error
   */
  handleError(error) {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      let message = `Server error (${status})`;
      
      if (data?.message) {
        message = data.message;
      } else if (data?.detail) {
        message = data.detail;
      } else if (typeof data === 'string') {
        message = data;
      } else if (data?.non_field_errors) {
        message = data.non_field_errors[0];
      } else if (data) {
        // Handle field-specific errors
        const fieldErrors = Object.entries(data)
          .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
          .join('; ');
        if (fieldErrors) {
          message = fieldErrors;
        }
      }
      
      return new Error(message);
    } else if (error.request) {
      // Network error
      return new Error('Network error - please check your connection and ensure the backend server is running');
    } else {
      // Other error
      return new Error(error.message || 'An unexpected error occurred');
    }
  }
}

// Export singleton instance
const apiServiceInstance = new APIService();
export default apiServiceInstance;