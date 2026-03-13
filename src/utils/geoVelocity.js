// Geo-Velocity Engine Utility Functions

/**
 * Calculates the great-circle distance between two points on the Earth's surface using the Haversine formula.
 * @param {number} lat1 Latitude of point 1 in degrees
 * @param {number} lon1 Longitude of point 1 in degrees
 * @param {number} lat2 Latitude of point 2 in degrees
 * @param {number} lon2 Longitude of point 2 in degrees
 * @returns {number} Distance in kilometers
 */
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return Math.round(R * c);
};

/**
 * Calculates travel speed required between two points.
 * @param {number} distanceKm Distance traveled in kilometers
 * @param {number} timeDifferenceMs Time difference in milliseconds
 * @returns {number} Speed in km/h
 */
export const calculateSpeedKmh = (distanceKm, timeDifferenceMs) => {
  if (timeDifferenceMs <= 0) return Infinity; // Prevent divide by zero
  const hours = timeDifferenceMs / (1000 * 60 * 60);
  return Math.round(distanceKm / hours);
};

/**
 * Evaluates a transaction sequence for Impossible Travel Fraud.
 * @param {Array} history Array of previous transactions for the user (chronological order)
 * @param {Object} currentTxn The new transaction to evaluate
 * @returns {Object|null} Returns fraud details if rule triggers, or null if clean.
 */
export const evaluateGeoVelocity = (history, currentTxn) => {
  if (!history || history.length === 0) return null;

  // We only compare against the most recent preceding transaction for simplicity of the velocity rule
  // though we could compare against the whole chain if we wanted to find the worst-case violation.
  const previousTxn = history[history.length - 1];

  const distanceKm = calculateDistanceKm(
    previousTxn.latitude, previousTxn.longitude,
    currentTxn.latitude, currentTxn.longitude
  );

  const prevTime = new Date(previousTxn.timestamp).getTime();
  const currTime = new Date(currentTxn.timestamp).getTime();
  const timeDiffMs = currTime - prevTime;
  const timeDiffMins = Math.round(timeDiffMs / (1000 * 60));

  const speedKmh = calculateSpeedKmh(distanceKm, timeDiffMs);

  // Fraud Rule:
  // IF (distance > 500 AND time < 30) OR (speed > 1000)
  if ((distanceKm > 500 && timeDiffMins < 30) || speedKmh > 1000) {
    return {
      ruleTriggered: 'Impossible Travel',
      violatingTransaction: previousTxn,
      distanceKm,
      timeDiffMins,
      speedKmh,
      riskScoreAdjustment: 95
    };
  }

  return null;
};
