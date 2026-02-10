import axios from 'axios';

const API_BASE_URL = 'https://energy-ingestion-system-2.onrender.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const telemetryAPI = {
  ingest: (data) => api.post('/telemetry/ingest', data),
  ingestBatch: (data) => api.post('/telemetry/ingest/batch', data),
  getAllMeterStatuses: () => api.get('/telemetry/meters/current'),
  getAllVehicleStatuses: () => api.get('/telemetry/vehicles/current'),
  getMeterStatus: (meterId) => api.get(`/telemetry/meter/${meterId}/current`),
  getVehicleStatus: (vehicleId) => api.get(`/telemetry/vehicle/${vehicleId}/current`),
};

export const analyticsAPI = {
  getVehiclePerformance: (vehicleId) => api.get(`/analytics/performance/${vehicleId}`),
  getFleetStatistics: () => api.get('/analytics/fleet'),
  getVehicleTrend: (vehicleId, hours = 24) => api.get(`/analytics/trend/${vehicleId}?hours=${hours}`),
};

export default api;
