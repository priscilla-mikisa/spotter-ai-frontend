import { useState, useCallback } from 'react';
import apiServiceInstance from '../services/api';
import { toast } from 'react-toastify';

/**
 * Custom hook for API calls with loading states and error handling
 * @returns {Object} API methods with loading states
 */
export const useAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Execute API call with loading state management
   * @param {Function} apiCall - API function to call
   * @param {Object} options - Options for error handling
   * @returns {Promise} API call result
   */
  const executeAPI = useCallback(async (apiCall, options = {}) => {
    const { 
      showErrorToast = true, 
      showSuccessToast = false, 
      successMessage = 'Operation completed successfully' 
    } = options;

    setLoading(true);
    setError(null);

    try {
      const result = await apiCall();
      
      if (showSuccessToast) {
        toast.success(successMessage);
      }
      
      return result;
    } catch (err) {
      setError(err.message);
      
      if (showErrorToast) {
        toast.error(err.message);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get drivers with loading state
   */
  const getDrivers = useCallback(async () => {
    return executeAPI(() => apiServiceInstance.getDrivers());
  }, [executeAPI]);

  /**
   * Create trip with loading state
   */
  const createTrip = useCallback(async (tripData) => {
    return executeAPI(
      () => apiServiceInstance.createTrip(tripData),
      { 
        showSuccessToast: true, 
        successMessage: 'Trip created successfully!' 
      }
    );
  }, [executeAPI]);

  /**
   * Calculate route with loading state
   */
  const calculateRoute = useCallback(async (tripId) => {
    return executeAPI(
      () => apiServiceInstance.calculateRoute(tripId),
      { 
        showSuccessToast: true, 
        successMessage: 'Route calculated successfully!' 
      }
    );
  }, [executeAPI]);

  /**
   * Get trip details with loading state
   */
  const getTripDetails = useCallback(async (tripId) => {
    return executeAPI(() => apiServiceInstance.getTripDetails(tripId));
  }, [executeAPI]);

  return {
    loading,
    error,
    getDrivers,
    createTrip,
    calculateRoute,
    getTripDetails
  };
};
