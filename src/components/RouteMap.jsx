import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import '../styles/RouteMap.css';

// Set Mapbox access token
mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjazZqb2p2N2IwMDEzM3BtbXEzeTNkMGZrIn0.example';

/**
 * Interactive route map component with HOS compliance visualization
 * Shows route, planned stops, and compliance information
 */
const RouteMap = ({ routeData, tripData, onStopClick }) => {
  const mapContainer = useRef();
  const map = useRef();
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  /**
   * Initialize Mapbox map
   */
  useEffect(() => {
    if (!map.current) {
      console.log('🗺️ Initializing Mapbox map');
      
      try {
        map.current = new mapboxgl.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/streets-v12',
          center: [-95.7129, 37.0902], // Center of US
          zoom: 4,
          attributionControl: false
        });

        map.current.on('load', () => {
          console.log('✅ Map loaded successfully');
          setMapLoaded(true);
          setMapError(false);
          initializeMapFeatures();
        });

        map.current.on('error', (e) => {
          console.error('❌ Map error:', e);
          setMapError(true);
        });
      } catch (error) {
        console.error('❌ Failed to initialize map:', error);
        setMapError(true);
      }
    }

    return () => {
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  /**
   * Initialize map sources and layers
   */
  const initializeMapFeatures = () => {
    console.log('🎨 Initializing map features');

    try {
      // Add route line source
      map.current.addSource('route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: []
          }
        }
      });

      // Add route line layer
      map.current.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#3498db',
          'line-width': 4,
          'line-opacity': 0.8
        }
      });

      // Add stops source
      map.current.addSource('stops', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: []
        }
      });

      // Add stop layers with different colors by type
      const stopTypes = {
        'fuel': '#f39c12',    // Orange
        'rest': '#e74c3c',    // Red
        'pickup': '#27ae60',  // Green
        'delivery': '#8e44ad', // Purple
        'sleeper': '#2980b9'  // Blue
      };

      Object.entries(stopTypes).forEach(([type, color]) => {
        map.current.addLayer({
          id: `stops-${type}`,
          type: 'circle',
          source: 'stops',
          filter: ['==', ['get', 'stop_type'], type],
          paint: {
            'circle-radius': 10,
            'circle-color': color,
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 3,
            'circle-opacity': 0.9
          }
        });

        // Add click handler for each stop type
        map.current.on('click', `stops-${type}`, handleStopClick);
        map.current.on('mouseenter', `stops-${type}`, () => {
          map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', `stops-${type}`, () => {
          map.current.getCanvas().style.cursor = '';
        });
      });
    } catch (error) {
      console.error('❌ Error initializing map features:', error);
    }
  };

  /**
   * Update route display when route data changes
   */
  useEffect(() => {
    if (mapLoaded && routeData && !mapError) {
      console.log('🔄 Updating route display', routeData);
      updateRouteDisplay(routeData);
    }
  }, [mapLoaded, routeData, mapError]);

  /**
   * Update map with route and stops data
   * @param {Object} data - Route data
   */
  const updateRouteDisplay = (data) => {
    try {
      // Update route line
      if (data.route_coordinates && data.route_coordinates.length > 0) {
        console.log(`📍 Updating route with ${data.route_coordinates.length} coordinates`);
        
        map.current.getSource('route').setData({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: data.route_coordinates
          }
        });
      }

      // Update stops
      if (data.planned_stops && data.planned_stops.length > 0) {
        console.log(`🛑 Updating ${data.planned_stops.length} planned stops`);
        
        const stopFeatures = data.planned_stops.map((stop, index) => ({
          type: 'Feature',
          id: index,
          properties: {
            stop_type: stop.stop_type,
            location: stop.location,
            duration: stop.duration_minutes,
            reason: stop.reason,
            arrival_time: stop.estimated_arrival,
            departure_time: stop.estimated_departure,
            stop_order: stop.stop_order
          },
          geometry: {
            type: 'Point',
            coordinates: [stop.coordinates.lng, stop.coordinates.lat]
          }
        }));

        map.current.getSource('stops').setData({
          type: 'FeatureCollection',
          features: stopFeatures
        });
      }

      // Fit map bounds to route
      if (data.bounds && data.bounds.ne && data.bounds.sw) {
        console.log('🎯 Fitting map to route bounds');
        map.current.fitBounds([
          [data.bounds.sw.lng, data.bounds.sw.lat],
          [data.bounds.ne.lng, data.bounds.ne.lat]
        ], { 
          padding: 50,
          duration: 1000
        });
      }
    } catch (error) {
      console.error('❌ Error updating route display:', error);
    }
  };

  /**
   * Handle stop click events
   * @param {Object} e - Click event
   */
  const handleStopClick = (e) => {
    const properties = e.features[0].properties;
    console.log('🎯 Stop clicked:', properties);

    // Create popup with stop details
    new mapboxgl.Popup({ offset: 15 })
      .setLngLat(e.lngLat)
      .setHTML(`
        <div class="stop-popup">
          <h4>${properties.stop_type.toUpperCase()} STOP</h4>
          <div class="popup-content">
            <p><strong>Location:</strong> ${properties.location}</p>
            <p><strong>Duration:</strong> ${properties.duration} minutes</p>
            <p><strong>Reason:</strong> ${properties.reason}</p>
            ${properties.arrival_time ? `<p><strong>Arrival:</strong> ${new Date(properties.arrival_time).toLocaleTimeString()}</p>` : ''}
            ${properties.departure_time ? `<p><strong>Departure:</strong> ${new Date(properties.departure_time).toLocaleTimeString()}</p>` : ''}
          </div>
        </div>
      `)
      .addTo(map.current);

    // Call parent callback if provided
    if (onStopClick) {
      onStopClick(properties);
    }
  };

  /**
   * Render route statistics
   */
  const renderRouteStats = () => {
    if (!routeData) return null;

    return (
      <div className="route-info">
        <h4>Route Summary</h4>
        <div className="route-stat">
          <span className="stat-label">Total Distance:</span>
          <span className="stat-value">{Math.round(routeData.total_distance || 0)} mi</span>
        </div>
        <div className="route-stat">
          <span className="stat-label">Driving Time:</span>
          <span className="stat-value">
            {Math.floor((routeData.driving_time || 0) / 60)}h {Math.round((routeData.driving_time || 0) % 60)}m
          </span>
        </div>
        <div className="route-stat">
          <span className="stat-label">Required Stops:</span>
          <span className="stat-value">{routeData.planned_stops?.length || 0}</span>
        </div>
        <div className="route-stat">
          <span className="stat-label">HOS Compliant:</span>
          <span className={`stat-value ${routeData.compliance_status?.is_compliant ? 'compliant' : 'non-compliant'}`}>
            {routeData.compliance_status?.is_compliant ? '✅ Yes' : '❌ No'}
          </span>
        </div>
      </div>
    );
  };

  /**
   * Render map legend
   */
  const renderMapLegend = () => (
    <div className="map-legend">
      <h4>Stop Types</h4>
      <div className="legend-item">
        <div className="legend-color fuel"></div>
        <span>Fuel Stop</span>
      </div>
      <div className="legend-item">
        <div className="legend-color rest"></div>
        <span>Rest Break</span>
      </div>
      <div className="legend-item">
        <div className="legend-color pickup"></div>
        <span>Pickup</span>
      </div>
      <div className="legend-item">
        <div className="legend-color delivery"></div>
        <span>Delivery</span>
      </div>
      <div className="legend-item">
        <div className="legend-color sleeper"></div>
        <span>Sleeper Berth</span>
      </div>
    </div>
  );

  if (mapError) {
    return (
      <div className="map-wrapper">
        <div className="map-error">
          <h3>Map Not Available</h3>
          <p>Unable to load the map. Please check your Mapbox token configuration.</p>
          <p>The route calculation will still work without the map visualization.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="map-wrapper">
      <div ref={mapContainer} className="map-container" />
      
      {/* Route Information Overlay */}
      {renderRouteStats()}
      
      {/* Map Legend */}
      {renderMapLegend()}
      
      {/* Loading Overlay */}
      {!mapLoaded && !mapError && (
        <div className="map-loading">
          <div className="spinner"></div>
          <p>Loading map...</p>
        </div>
      )}
    </div>
  );
};

export default RouteMap;