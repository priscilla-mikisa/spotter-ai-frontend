import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAPI } from '../hooks/useAPI';
import '../styles/TripForm.css';

/**
 * Trip input form component
 * Handles user input for trip planning with validation
 */
const TripForm = ({ onSubmit, loading: formLoading = false }) => {
  const [drivers, setDrivers] = useState([]);
  const { getDrivers, loading: driversLoading } = useAPI();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid }
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      current_location: '',
      pickup_location: '',
      dropoff_location: '',
      current_cycle_hours: 0,
      driver: ''
    }
  });

  // Load drivers on component mount
  useEffect(() => {
    const loadDrivers = async () => {
      try {
        const driversList = await getDrivers();
        setDrivers(driversList);
      } catch (error) {
        console.error('Failed to load drivers:', error);
      }
    };
    
    loadDrivers();
  }, [getDrivers]);

  const currentHours = watch('current_cycle_hours');
  const remainingHours = 70 - (currentHours || 0);

  /**
   * Handle form submission
   * @param {Object} data - Form data
   */
  const handleFormSubmit = (data) => {
    console.log('🚛 Submitting trip form:', data);
    onSubmit(data);
  };

  return (
    <div className="trip-form-container">
      <div className="input-panel">
        <h2>Trip Details</h2>
        
        <form onSubmit={handleSubmit(handleFormSubmit)} className="trip-form">
          {/* Driver Selection */}
          <div className="form-group">
            <label htmlFor="driver">Driver *</label>
            <select
              id="driver"
              {...register('driver', {
                required: 'Please select a driver'
              })}
              className={errors.driver ? 'error' : ''}
              disabled={driversLoading}
            >
              <option value="">
                {driversLoading ? 'Loading drivers...' : 'Select a driver'}
              </option>
              {drivers.map((driver) => (
                <option key={driver.id} value={driver.id}>
                  {driver.name} ({driver.driver_id})
                </option>
              ))}
            </select>
            {errors.driver && (
              <span className="error-message">{errors.driver.message}</span>
            )}
          </div>

          {/* Current Location Input */}
          <div className="form-group">
            <label htmlFor="current_location">Current Location *</label>
            <input
              id="current_location"
              type="text"
              placeholder="Enter current address or coordinates"
              {...register('current_location', {
                required: 'Current location is required',
                minLength: {
                  value: 3,
                  message: 'Location must be at least 3 characters'
                }
              })}
              className={errors.current_location ? 'error' : ''}
            />
            {errors.current_location && (
              <span className="error-message">{errors.current_location.message}</span>
            )}
          </div>

          {/* Pickup Location Input */}
          <div className="form-group">
            <label htmlFor="pickup_location">Pickup Location *</label>
            <input
              id="pickup_location"
              type="text"
              placeholder="Enter pickup address"
              {...register('pickup_location', {
                required: 'Pickup location is required',
                minLength: {
                  value: 3,
                  message: 'Location must be at least 3 characters'
                }
              })}
              className={errors.pickup_location ? 'error' : ''}
            />
            {errors.pickup_location && (
              <span className="error-message">{errors.pickup_location.message}</span>
            )}
          </div>

          {/* Drop-off Location Input */}
          <div className="form-group">
            <label htmlFor="dropoff_location">Drop-off Location *</label>
            <input
              id="dropoff_location"
              type="text"
              placeholder="Enter delivery address"
              {...register('dropoff_location', {
                required: 'Drop-off location is required',
                minLength: {
                  value: 3,
                  message: 'Location must be at least 3 characters'
                }
              })}
              className={errors.dropoff_location ? 'error' : ''}
            />
            {errors.dropoff_location && (
              <span className="error-message">{errors.dropoff_location.message}</span>
            )}
          </div>

          {/* Current Cycle Hours */}
          <div className="cycle-hours">
            <h3>Current Cycle Hours Used</h3>
            <div className="form-group">
              <label htmlFor="current_cycle_hours">
                Hours used in current 8-day cycle (0-70)
              </label>
              <input
                id="current_cycle_hours"
                type="number"
                min="0"
                max="70"
                step="0.5"
                placeholder="Enter hours (e.g., 42.5)"
                {...register('current_cycle_hours', {
                  required: 'Current cycle hours is required',
                  min: {
                    value: 0,
                    message: 'Hours cannot be negative'
                  },
                  max: {
                    value: 70,
                    message: 'Hours cannot exceed 70 (maximum cycle limit)'
                  },
                  valueAsNumber: true
                })}
                className={errors.current_cycle_hours ? 'error' : ''}
              />
              {errors.current_cycle_hours && (
                <span className="error-message">{errors.current_cycle_hours.message}</span>
              )}
            </div>
            
            {/* Hours Display */}
            <div className="hours-display">
              <div className="hours-used">
                <span className="hours-value">{currentHours || 0}</span>
                <span className="hours-label">/ 70 Hours Used</span>
              </div>
              <div className={`hours-remaining ${remainingHours <= 10 ? 'warning' : ''}`}>
                <span className="hours-value">{remainingHours}</span>
                <span className="hours-label">Hours Remaining</span>
              </div>
            </div>
            
            {remainingHours <= 10 && (
              <div className="warning-message">
                ⚠️ Low cycle hours remaining - plan accordingly
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={`calculate-btn ${formLoading ? 'loading' : ''}`}
            disabled={!isValid || formLoading}
          >
            {formLoading ? (
              <>
                <div className="spinner"></div>
                Calculating Route...
              </>
            ) : (
              'Calculate Route & Generate ELD Logs'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TripForm;