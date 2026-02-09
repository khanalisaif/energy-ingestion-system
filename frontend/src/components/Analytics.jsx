import React, { useState, useEffect } from 'react';
import { analyticsAPI, telemetryAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertTriangle, Battery, Zap, Activity } from 'lucide-react';

const Analytics = () => {
  const [vehicleId, setVehicleId] = useState('');
  const [vehicles, setVehicles] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [trendData, setTrendData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await telemetryAPI.getAllVehicleStatuses();
      setVehicles(res.data.data);
      if (res.data.data.length > 0) {
        setVehicleId(res.data.data[0].vehicleId);
      }
    } catch (err) {
    }
  };

  const fetchAnalytics = async () => {
    if (!vehicleId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const [perfRes, trendRes] = await Promise.all([
        analyticsAPI.getVehiclePerformance(vehicleId),
        analyticsAPI.getVehicleTrend(vehicleId, 24),
      ]);
      
      setPerformance(perfRes.data.data);
      setTrendData(trendRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vehicleId) {
      fetchAnalytics();
    }
  }, [vehicleId]);

  const getEfficiencyColor = (ratio) => {
    if (ratio >= 85) return '#38a169';
    if (ratio >= 75) return '#d69e2e';
    return '#e53e3e';
  };

  return (
    <div className="container">
      <h1 style={{ color: 'white', marginBottom: '2rem', fontSize: '2.5rem', fontWeight: '700' }}>
        Vehicle Analytics
      </h1>

      <div className="card mb-3">
        <div className="form-group">
          <label className="form-label">Select Vehicle</label>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <select
              className="form-select"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              style={{ flex: 1 }}
            >
              <option value="">-- Select Vehicle --</option>
              {vehicles.map((v) => (
                <option key={v.vehicleId} value={v.vehicleId}>
                  {v.vehicleId} (SoC: {v.soc}%)
                </option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={fetchAnalytics} disabled={!vehicleId || loading}>
              {loading ? 'Loading...' : 'Analyze'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      )}

      {performance && !loading && (
        <>
          <div className="grid grid-4 mb-3">
            <div className="stat-card">
              <div className="stat-label">
                <Zap size={20} />
                AC Consumed
              </div>
              <div className="stat-value">{performance.energyMetrics.totalAcConsumed}</div>
              <div className="stat-subtitle">kWh (24h)</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">
                <Battery size={20} />
                DC Delivered
              </div>
              <div className="stat-value">{performance.energyMetrics.totalDcDelivered}</div>
              <div className="stat-subtitle">kWh (24h)</div>
            </div>

            <div className="stat-card" style={{
              background: `linear-gradient(135deg, ${getEfficiencyColor(performance.energyMetrics.efficiencyRatio)} 0%, ${getEfficiencyColor(performance.energyMetrics.efficiencyRatio)}dd 100%)`
            }}>
              <div className="stat-label">
                <TrendingUp size={20} />
                Efficiency
              </div>
              <div className="stat-value">{performance.energyMetrics.efficiencyRatio}%</div>
              <div className="stat-subtitle">{performance.energyMetrics.efficiencyStatus}</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">
                <Activity size={20} />
                Avg Temp
              </div>
              <div className="stat-value">{performance.batteryMetrics.avgTemperature}°C</div>
              <div className="stat-subtitle">{performance.batteryMetrics.temperatureStatus}</div>
            </div>
          </div>

          {performance.alerts && performance.alerts.length > 0 && (
            <div className="card mb-3">
              <div className="card-header">
                <h2 className="card-title">
                  <AlertTriangle size={24} />
                  Alerts & Recommendations
                </h2>
              </div>
              {performance.alerts.map((alert, index) => (
                <div
                  key={index}
                  className={`alert ${
                    alert.severity === 'HIGH' ? 'alert-error' :
                    alert.severity === 'MEDIUM' ? 'alert-warning' : 'alert-info'
                  }`}
                >
                  <div>
                    <div style={{ fontWeight: '700', marginBottom: '0.5rem' }}>
                      {alert.type.replace(/_/g, ' ')}
                    </div>
                    <div style={{ marginBottom: '0.5rem' }}>{alert.message}</div>
                    <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                      💡 {alert.recommendation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="card mb-3">
            <div className="card-header">
              <h2 className="card-title">
                <Zap size={24} />
                Energy Performance
              </h2>
            </div>
            <div className="grid grid-3">
              <div>
                <p style={{ fontSize: '0.875rem', color: '#718096', marginBottom: '0.5rem' }}>
                  Energy Loss
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#e53e3e' }}>
                  {performance.energyMetrics.energyLoss} kWh
                </p>
                <p style={{ fontSize: '0.75rem', color: '#a0aec0' }}>
                  {((performance.energyMetrics.energyLoss / performance.energyMetrics.totalAcConsumed) * 100).toFixed(2)}% loss
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: '#718096', marginBottom: '0.5rem' }}>
                  SoC Range
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#667eea' }}>
                  {performance.batteryMetrics.socRange.min}% - {performance.batteryMetrics.socRange.max}%
                </p>
                <p style={{ fontSize: '0.75rem', color: '#a0aec0' }}>
                  Current: {performance.batteryMetrics.socRange.current}%
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: '#718096', marginBottom: '0.5rem' }}>
                  Data Completeness
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#38a169' }}>
                  {performance.operationalMetrics.dataCompleteness}%
                </p>
                <p style={{ fontSize: '0.75rem', color: '#a0aec0' }}>
                  {performance.operationalMetrics.dataPoints} / {performance.operationalMetrics.expectedDataPoints} points
                </p>
              </div>
            </div>
          </div>

          {trendData && trendData.dataPoints.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <TrendingUp size={24} />
                  24-Hour Trend
                </h2>
              </div>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trendData.dataPoints}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(timestamp) => new Date(timestamp).toLocaleTimeString()}
                  />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    labelFormatter={(timestamp) => new Date(timestamp).toLocaleString()}
                    formatter={(value, name) => {
                      if (name === 'SoC') return [value + '%', name];
                      if (name === 'Battery Temp') return [value + '°C', name];
                      return [value + ' kWh', name];
                    }}
                  />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="soc"
                    stroke="#667eea"
                    name="SoC"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="batteryTemp"
                    stroke="#e53e3e"
                    name="Battery Temp"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Analytics;
