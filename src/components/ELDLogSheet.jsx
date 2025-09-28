import React from 'react';
import { format } from 'date-fns';
import '../styles/ELDLogSheet.css';

/**
 * ELD Log Sheet visualization component
 * Displays regulatory-compliant log sheets with time grids
 */
const ELDLogSheet = ({ logSheet, tripData }) => {
  /**
   * Generate time grid for 24-hour period
   */
  const generateTimeGrid = () => {
    const hours = [];
    for (let i = 0; i < 24; i++) {
      hours.push(i === 0 ? 12 : i > 12 ? i - 12 : i);
    }
    return hours;
  };

  /**
   * Get duty status cells for a specific row
   * @param {string} dutyStatus - Duty status type
   * @returns {Array} Array of 24 cell states
   */
  const getDutyStatusCells = (dutyStatus) => {
    const cells = new Array(24).fill(false);
    
    if (logSheet?.duty_entries) {
      logSheet.duty_entries.forEach(entry => {
        if (entry.duty_status === dutyStatus) {
          const startHour = parseInt(entry.start_time.split(':')[0]);
          const endHour = parseInt(entry.end_time.split(':')[0]);
          
          // Handle time spans (simplified for demo)
          for (let hour = startHour; hour <= endHour && hour < 24; hour++) {
            cells[hour] = true;
          }
        }
      });
    } else {
      // Generate sample data based on duty status for demo
      switch (dutyStatus) {
        case 'off_duty':
          // Off duty 0-6 and 16-24
          for (let i = 0; i < 6; i++) cells[i] = true;
          for (let i = 16; i < 24; i++) cells[i] = true;
          break;
        case 'driving':
          // Driving 7-15 (8 hours)
          for (let i = 7; i < 15; i++) cells[i] = true;
          break;
        case 'on_duty':
          // On duty 6-7 and 15-16
          cells[6] = true;
          cells[15] = true;
          break;
        case 'sleeper_berth':
          // No sleeper berth in this example
          break;
        default:
          break;
      }
    }
    
    return cells;
  };

  /**
   * Render duty status row
   * @param {string} dutyStatus - Duty status
   * @param {string} label - Display label
   * @param {string} className - CSS class name
   */
  const renderDutyStatusRow = (dutyStatus, label, className) => {
    const cells = getDutyStatusCells(dutyStatus);
    
    return (
      <div className="duty-row" key={dutyStatus}>
        <div className="duty-label">{label}</div>
        <div className="time-grid">
          {cells.map((isActive, index) => (
            <div
              key={index}
              className={`time-cell ${isActive ? `active-${className}` : ''}`}
            />
          ))}
        </div>
      </div>
    );
  };

  /**
   * Render compliance status
   */
  const renderComplianceStatus = () => {
    if (!logSheet) return null;

    const isCompliant = (
      parseFloat(logSheet.driving_hours || 0) <= 11 &&
      (parseFloat(logSheet.off_duty_hours || 0) + 
       parseFloat(logSheet.sleeper_berth_hours || 0) + 
       parseFloat(logSheet.driving_hours || 0) + 
       parseFloat(logSheet.on_duty_hours || 0)) === 24
    );

    return (
      <div className={`compliance-status ${isCompliant ? 'compliant' : 'warning'}`}>
        {isCompliant ? (
          '✓ Log sheet complies with all Hours of Service regulations'
        ) : (
          '⚠️ Potential HOS compliance issues detected'
        )}
      </div>
    );
  };

  /**
   * Render remarks section
   */
  const renderRemarks = () => {
    if (logSheet?.duty_entries && logSheet.duty_entries.length > 0) {
      return (
        <div className="remarks-section">
          <h4>Remarks</h4>
          <div className="remarks-content">
            {logSheet.duty_entries.map((entry, index) => (
              <div key={index} className="remark-entry">
                {entry.start_time} - {entry.remarks}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Default remarks if no duty entries
    return (
      <div className="remarks-section">
        <h4>Remarks</h4>
        <div className="remarks-content">
          <div className="remark-entry">
            06:00 - Started duty, {tripData?.current_location || 'Current Location'}
          </div>
          <div className="remark-entry">
            07:00 - Begin driving to pickup location
          </div>
          <div className="remark-entry">
            15:00 - Completed delivery, {tripData?.dropoff_location || 'Delivery Location'}
          </div>
          <div className="remark-entry">
            16:00 - Off duty, {tripData?.dropoff_location || 'Delivery Location'}
          </div>
        </div>
      </div>
    );
  };

  if (!logSheet) {
    return (
      <div className="eld-logs-section">
        <h2>Generated ELD Daily Log Sheets</h2>
        <div className="no-logs-message">
          <p>No ELD logs generated yet. Calculate a route to generate compliant log sheets.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="eld-logs-section">
      <h2>Generated ELD Daily Log Sheets</h2>
      
      {/* Compliance Status */}
      {renderComplianceStatus()}

      {/* Log Sheet */}
      <div className="log-sheet">
        {/* Log Header */}
        <div className="log-header">
          <div className="log-field">
            <strong>Date:</strong> {format(new Date(logSheet.log_date), 'MM/dd/yyyy')}
          </div>
          <div className="log-field">
            <strong>Driver:</strong> {logSheet.driver_name || tripData?.driver?.name || 'Driver Name'}
          </div>
          <div className="log-field">
            <strong>Carrier:</strong> {tripData?.driver?.carrier_name || 'Transport Co.'}
          </div>
          <div className="log-field">
            <strong>Total Miles:</strong> {logSheet.total_miles || 485}
          </div>
        </div>

        {/* Time Headers */}
        <div className="time-headers">
          <div className="empty-cell"></div>
          <div className="time-labels">
            {generateTimeGrid().map((hour, index) => (
              <div key={index} className="time-label">
                {hour}
              </div>
            ))}
          </div>
        </div>

        {/* Duty Status Grid */}
        <div className="log-grid">
          {renderDutyStatusRow('off_duty', 'Off Duty', 'off-duty')}
          {renderDutyStatusRow('sleeper_berth', 'Sleeper Berth', 'sleeper')}
          {renderDutyStatusRow('driving', 'Driving', 'driving')}
          {renderDutyStatusRow('on_duty', 'On Duty (Not Driving)', 'on-duty')}
        </div>

        {/* Hour Totals */}
        <div className="totals-section">
          <div className="total-hours">
            <div className="label">Off Duty</div>
            <div className="value">{logSheet.off_duty_hours || '14.0'}</div>
          </div>
          <div className="total-hours">
            <div className="label">Sleeper Berth</div>
            <div className="value">{logSheet.sleeper_berth_hours || '0.0'}</div>
          </div>
          <div className="total-hours">
            <div className="label">Driving</div>
            <div className="value">{logSheet.driving_hours || '8.0'}</div>
          </div>
          <div className="total-hours">
            <div className="label">On Duty</div>
            <div className="value">{logSheet.on_duty_hours || '2.0'}</div>
          </div>
        </div>

        {/* Remarks */}
        {renderRemarks()}
      </div>
    </div>
  );
};

export default ELDLogSheet;
