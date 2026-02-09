import React, { useState } from 'react';
import { telemetryAPI } from '../services/api';
import { Upload, CheckCircle, AlertTriangle, Battery, Zap } from 'lucide-react';

const Ingestion = () => {
  const [telemetryType, setTelemetryType] = useState('vehicle');
  const [formData, setFormData] = useState({
    vehicleId: 'VEH-001',
    soc: 75,
    kwhDeliveredDc: 8.5,
    batteryTemp: 32,
    meterId: 'METER-001',
    kwhConsumedAc: 10.2,
    voltage: 230,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: parseFloat(value) || value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = {
        timestamp: new Date().toISOString(),
      };

      if (telemetryType === 'vehicle') {
        payload.vehicleId = formData.vehicleId;
        payload.soc = parseFloat(formData.soc);
        payload.kwhDeliveredDc = parseFloat(formData.kwhDeliveredDc);
        payload.batteryTemp = parseFloat(formData.batteryTemp);
      } else {
        payload.meterId = formData.meterId;
        payload.kwhConsumedAc = parseFloat(formData.kwhConsumedAc);
        payload.voltage = parseFloat(formData.voltage);
      }

      const res = await telemetryAPI.ingest(payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateRandomData = () => {
    if (telemetryType === 'vehicle') {
      setFormData({
        ...formData,
        soc: parseFloat((Math.random() * 100).toFixed(2)),
        kwhDeliveredDc: parseFloat((Math.random() * 10 + 3).toFixed(2)),
        batteryTemp: parseFloat((20 + Math.random() * 25).toFixed(2)),
      });
    } else {
      setFormData({
        ...formData,
        kwhConsumedAc: parseFloat((Math.random() * 12 + 5).toFixed(2)),
        voltage: parseFloat((220 + Math.random() * 20).toFixed(2)),
      });
    }
  };

  return (
    <div className="container">
      <h1 style={{ color: 'white', marginBottom: '2rem', fontSize: '2.5rem', fontWeight: '700' }}>
        Telemetry Ingestion
      </h1>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Upload size={24} />
              Ingest Telemetry
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Telemetry Type</label>
              <select
                className="form-select"
                value={telemetryType}
                onChange={(e) => setTelemetryType(e.target.value)}
              >
                <option value="vehicle">Vehicle Telemetry</option>
                <option value="meter">Meter Telemetry</option>
              </select>
            </div>

            {telemetryType === 'vehicle' ? (
              <>
                <div className="form-group">
                  <label className="form-label">Vehicle ID</label>
                  <input
                    type="text"
                    className="form-input"
                    name="vehicleId"
                    value={formData.vehicleId}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">State of Charge (SoC) %</label>
                  <input
                    type="number"
                    className="form-input"
                    name="soc"
                    value={formData.soc}
                    onChange={handleInputChange}
                    min="0"
                    max="100"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">DC Delivered (kWh)</label>
                  <input
                    type="number"
                    className="form-input"
                    name="kwhDeliveredDc"
                    value={formData.kwhDeliveredDc}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Battery Temperature (°C)</label>
                  <input
                    type="number"
                    className="form-input"
                    name="batteryTemp"
                    value={formData.batteryTemp}
                    onChange={handleInputChange}
                    step="0.01"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Meter ID</label>
                  <input
                    type="text"
                    className="form-input"
                    name="meterId"
                    value={formData.meterId}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">AC Consumed (kWh)</label>
                  <input
                    type="number"
                    className="form-input"
                    name="kwhConsumedAc"
                    value={formData.kwhConsumedAc}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Voltage (V)</label>
                  <input
                    type="number"
                    className="form-input"
                    name="voltage"
                    value={formData.voltage}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
                {loading ? 'Ingesting...' : 'Ingest Data'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={generateRandomData}>
                Random Data
              </button>
            </div>
          </form>

          {error && (
            <div className="alert alert-error mt-3">
              <AlertTriangle size={20} />
              {error}
            </div>
          )}

          {result && (
            <div className="alert alert-success mt-3">
              <CheckCircle size={20} />
              <div>
                <strong>{result.message}</strong>
                <div style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                  Type: {result.data.type} | Timestamp: {new Date().toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              {telemetryType === 'vehicle' ? <Battery size={24} /> : <Zap size={24} />}
              Data Schema
            </h2>
          </div>

          {telemetryType === 'vehicle' ? (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#2d3748' }}>
                Vehicle Telemetry
              </h3>
              <pre style={{
                background: '#f7fafc',
                padding: '1rem',
                borderRadius: '8px',
                fontSize: '0.875rem',
                overflow: 'auto'
              }}>
{`{
  "vehicleId": "string",
  "soc": number (0-100),
  "kwhDeliveredDc": number,
  "batteryTemp": number,
  "timestamp": "ISO 8601"
}`}
              </pre>
              <div className="mt-3" style={{ fontSize: '0.875rem', color: '#718096' }}>
                <p><strong>Description:</strong></p>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  <li><strong>vehicleId:</strong> Unique vehicle identifier</li>
                  <li><strong>soc:</strong> State of Charge (battery percentage)</li>
                  <li><strong>kwhDeliveredDc:</strong> DC energy delivered to battery</li>
                  <li><strong>batteryTemp:</strong> Battery temperature in Celsius</li>
                </ul>
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#2d3748' }}>
                Meter Telemetry
              </h3>
              <pre style={{
                background: '#f7fafc',
                padding: '1rem',
                borderRadius: '8px',
                fontSize: '0.875rem',
                overflow: 'auto'
              }}>
{`{
  "meterId": "string",
  "kwhConsumedAc": number,
  "voltage": number,
  "timestamp": "ISO 8601"
}`}
              </pre>
              <div className="mt-3" style={{ fontSize: '0.875rem', color: '#718096' }}>
                <p><strong>Description:</strong></p>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                  <li><strong>meterId:</strong> Unique meter identifier</li>
                  <li><strong>kwhConsumedAc:</strong> AC energy consumed from grid</li>
                  <li><strong>voltage:</strong> Grid voltage in volts</li>
                </ul>
              </div>
            </div>
          )}

          <div className="alert alert-info mt-3">
            <strong>💡 Polymorphic Ingestion:</strong> The system automatically detects whether incoming data is meter or vehicle telemetry based on the fields present.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ingestion;
