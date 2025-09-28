import React, { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import TripForm from './components/TripForm';
import RouteMap from './components/RouteMap';
import ELDLogSheet from './components/ELDLogSheet';
import { useAPI } from './hooks/useAPI';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

/**
 * Main application component
 * Orchestrates trip planning, route calculation, and ELD log generation
 */
function App() {
  // State management
  const [currentTrip, setCurrentTrip] = useState(null);
  const [routeData, setRouteData] = useState(null);

  // API hooks
  const { loading, createTrip, calculateRoute } = useAPI();

  /**
   * Handle trip form submission
   * @param {Object} formData - Trip form data
   */
  const handleTripSubmit = async (formData) => {
    console.log('🚛 Processing trip submission:', formData);
    
    try {
      // Create trip
      const tripResponse = await createTrip(formData);
      setCurrentTrip(tripResponse);
      console.log('✅ Trip created:', tripResponse);

      // Calculate route automatically
      const routeResponse = await calculateRoute(tripResponse.trip_id);
      setRouteData(routeResponse.route_data);
      
      console.log('✅ Route calculated and logs generated');
      
    } catch (error) {
      console.error('❌ Error processing trip:', error);
      // Error is already handled by useAPI hook with toast
    }
  };

  /**
   * Handle stop click on map
   * @param {Object} stopProperties - Stop properties from map
   */
  const handleStopClick = (stopProperties) => {
    console.log('🗺️ Map stop clicked:', stopProperties);
    // Could show detailed stop information in a modal
  };

  /**
   * Get current log sheet (first one for demo)
   */
  const getCurrentLogSheet = () => {
    if (currentTrip?.log_sheets && currentTrip.log_sheets.length > 0) {
      return currentTrip.log_sheets[0];
    }
    return null;
  };

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <h1>ELD Route Planning System</h1>
        <p>Hours of Service Compliance & Route Optimization for Commercial Drivers</p>
      </div>

      {/* Main Content */}
      <div className="container">
        <div className="main-grid">
          {/* Left Panel - Trip Form */}
          <TripForm 
            onSubmit={handleTripSubmit}
            loading={loading}
          />

          {/* Right Panel - Map */}
          <div className="map-container">
            <RouteMap
              routeData={routeData}
              tripData={currentTrip}
              onStopClick={handleStopClick}
            />
          </div>
        </div>
        
        {/* ELD Log Sheets Section */}
        <ELDLogSheet 
          logSheet={getCurrentLogSheet()}
          tripData={currentTrip}
        />
      </div>

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
}

export default App;
