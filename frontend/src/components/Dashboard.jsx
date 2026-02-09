import React, { useState, useEffect } from 'react';
import { analyticsAPI, telemetryAPI } from '../services/api';
import { Activity, Battery, Zap, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const [fleetStats, setFleetStats] = useState(null);
  const [vehicleStatuses, setVehicleStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, vehiclesRes] = await Promise.all([
        analyticsAPI.getFleetStatistics(),
        telemetryAPI.getAllVehicleStatuses(),
      ]);
      
      setFleetStats(statsRes.data.data);
      setVehicleStatuses(vehiclesRes.data.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !fleetStats) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <AlertTriangle size={20} />
        Error loading dashboard: {error}
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ color: 'white', marginBottom: '2rem', fontSize: '2.5rem', fontWeight: '700' }}>
        Fleet Dashboard
      </h1>

      {fleetStats && (
        <>
          <div className="grid grid-4 mb-4">
            <div className="stat-card">
              <div className="stat-label">
                <Activity size={20} />
                Total Vehicles
              </div>
              <div className="stat-value">{fleetStats.fleet.totalVehicles}</div>
              <div className="stat-subtitle">Active in fleet</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">
                <Zap size={20} />
                AC Consumed
              </div>
              <div className="stat-value">{fleetStats.energy.totalAcConsumed}</div>
              <div className="stat-subtitle">kWh (24h)</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">
                <Battery size={20} />
                DC Delivered
              </div>
              <div className="stat-value">{fleetStats.energy.totalDcDelivered}</div>
              <div className="stat-subtitle">kWh (24h)</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">
                <TrendingUp size={20} />
                Efficiency
              </div>
              <div className="stat-value">{fleetStats.energy.fleetEfficiency}%</div>
              <div className="stat-subtitle">Fleet average</div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Activity size={24} />
                Fleet Energy Metrics
              </h2>
            </div>
            <div className="grid grid-3">
              <div>
                <p style={{ fontSize: '0.875rem', color: '#718096', marginBottom: '0.5rem' }}>
                  Energy Loss
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#e53e3e' }}>
                  {fleetStats.energy.totalLoss} kWh
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: '#718096', marginBottom: '0.5rem' }}>
                  Avg Battery Temp
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#667eea' }}>
                  {fleetStats.operationalMetrics.avgBatteryTemp}°C
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.875rem', color: '#718096', marginBottom: '0.5rem' }}>
                  Data Points
                </p>
                <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#38a169' }}>
                  {fleetStats.operationalMetrics.vehicleDataPoints.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Battery size={24} />
            Vehicle Status
          </h2>
          <button className="btn btn-secondary" onClick={fetchDashboardData}>
            Refresh
          </button>
        </div>
        
        {vehicleStatuses.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: '#718096' }}>
            No vehicle data available
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Vehicle ID</th>
                  <th>SoC</th>
                  <th>Battery Temp</th>
                  <th>DC Delivered</th>
                  <th>Status</th>
                  <th>Last Update</th>
                </tr>
              </thead>
              <tbody>
                {vehicleStatuses.map((vehicle) => (
                  <tr key={vehicle.vehicleId}>
                    <td>
                      <strong>{vehicle.vehicleId}</strong>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '100px',
                          height: '8px',
                          background: '#e2e8f0',
                          borderRadius: '4px',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            width: `${vehicle.soc}%`,
                            height: '100%',
                            background: vehicle.soc > 20 ? '#38a169' : '#e53e3e',
                            transition: 'width 0.3s'
                          }}></div>
                        </div>
                        <span style={{ fontWeight: '600' }}>{vehicle.soc}%</span>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        color: vehicle.batteryTemp > 45 ? '#e53e3e' : '#38a169'
                      }}>
                        {vehicle.batteryTemp}°C
                      </span>
                    </td>
                    <td>{vehicle.kwhDeliveredDc} kWh</td>
                    <td>
                      {vehicle.isCharging ? (
                        <span className="badge badge-success">
                          <Zap size={12} /> Charging
                        </span>
                      ) : (
                        <span className="badge badge-info">Idle</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.875rem', color: '#718096' }}>
                      {new Date(vehicle.lastUpdated).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
