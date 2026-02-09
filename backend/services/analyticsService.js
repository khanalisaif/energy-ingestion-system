import VehicleTelemetry from '../models/VehicleTelemetry.js';
import MeterTelemetry from '../models/MeterTelemetry.js';
import CurrentVehicleStatus from '../models/CurrentVehicleStatus.js';

class AnalyticsService {

  async getVehiclePerformance(vehicleId) {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const vehicleData = await VehicleTelemetry.aggregate([
      {
        $match: {
          vehicleId: vehicleId,
          timestamp: { 
            $gte: twentyFourHoursAgo,
            $lte: now
          }
        }
      },
      {
        $group: {
          _id: '$vehicleId',
          totalDcDelivered: { $sum: '$kwhDeliveredDc' },
          avgBatteryTemp: { $avg: '$batteryTemp' },
          minSoc: { $min: '$soc' },
          maxSoc: { $max: '$soc' },
          dataPoints: { $sum: 1 },
          latestTimestamp: { $max: '$timestamp' }
        }
      }
    ]);

    if (!vehicleData || vehicleData.length === 0) {
      throw new Error(`No data found for vehicle ${vehicleId} in the last 24 hours`);
    }

    const meterData = await MeterTelemetry.aggregate([
      {
        $match: {
          timestamp: { 
            $gte: twentyFourHoursAgo,
            $lte: now
          }
        }
      },
      {
        $group: {
          _id: null,
          totalAcConsumed: { $sum: '$kwhConsumedAc' },
          avgVoltage: { $avg: '$voltage' }
        }
      }
    ]);

    const vehicleStats = vehicleData[0];
    const meterStats = meterData[0] || { totalAcConsumed: 0, avgVoltage: 0 };

    const efficiencyRatio = meterStats.totalAcConsumed > 0 
      ? (vehicleStats.totalDcDelivered / meterStats.totalAcConsumed) * 100 
      : 0;

    const currentStatus = await CurrentVehicleStatus.findOne({ vehicleId });

    return {
      vehicleId,
      period: {
        start: twentyFourHoursAgo,
        end: now,
        hours: 24
      },
      energyMetrics: {
        totalAcConsumed: parseFloat(meterStats.totalAcConsumed.toFixed(2)),
        totalDcDelivered: parseFloat(vehicleStats.totalDcDelivered.toFixed(2)),
        energyLoss: parseFloat((meterStats.totalAcConsumed - vehicleStats.totalDcDelivered).toFixed(2)),
        efficiencyRatio: parseFloat(efficiencyRatio.toFixed(2)),
        efficiencyStatus: this.getEfficiencyStatus(efficiencyRatio)
      },
      batteryMetrics: {
        avgTemperature: parseFloat(vehicleStats.avgBatteryTemp.toFixed(2)),
        temperatureStatus: this.getTemperatureStatus(vehicleStats.avgBatteryTemp),
        socRange: {
          min: vehicleStats.minSoc,
          max: vehicleStats.maxSoc,
          current: currentStatus ? currentStatus.soc : vehicleStats.maxSoc
        }
      },
      operationalMetrics: {
        dataPoints: vehicleStats.dataPoints,
        expectedDataPoints: 1440, // 24 hours * 60 minutes
        dataCompleteness: parseFloat(((vehicleStats.dataPoints / 1440) * 100).toFixed(2)),
        lastUpdate: vehicleStats.latestTimestamp
      },
      currentStatus: currentStatus ? {
        soc: currentStatus.soc,
        batteryTemp: currentStatus.batteryTemp,
        isCharging: currentStatus.isCharging,
        lastUpdated: currentStatus.lastUpdated
      } : null,
      alerts: this.generateAlerts(efficiencyRatio, vehicleStats.avgBatteryTemp)
    };
  }

  getEfficiencyStatus(ratio) {
    if (ratio >= 85) return 'EXCELLENT';
    if (ratio >= 75) return 'GOOD';
    if (ratio >= 65) return 'FAIR';
    if (ratio >= 50) return 'POOR';
    return 'CRITICAL';
  }

  getTemperatureStatus(temp) {
    if (temp < 10) return 'TOO_COLD';
    if (temp >= 10 && temp <= 45) return 'OPTIMAL';
    if (temp > 45 && temp <= 60) return 'WARNING';
    return 'CRITICAL';
  }

  generateAlerts(efficiency, temperature) {
    const alerts = [];

    if (efficiency < 85) {
      alerts.push({
        type: 'EFFICIENCY_WARNING',
        severity: efficiency < 65 ? 'HIGH' : 'MEDIUM',
        message: `Charging efficiency is ${efficiency.toFixed(2)}%, below optimal threshold of 85%`,
        recommendation: 'Check charger hardware and connections for potential faults'
      });
    }

    if (temperature > 45) {
      alerts.push({
        type: 'TEMPERATURE_WARNING',
        severity: temperature > 60 ? 'HIGH' : 'MEDIUM',
        message: `Battery temperature is ${temperature.toFixed(2)}°C, above safe threshold`,
        recommendation: 'Reduce charging rate or allow cooling period'
      });
    }

    if (temperature < 10) {
      alerts.push({
        type: 'TEMPERATURE_LOW',
        severity: 'LOW',
        message: `Battery temperature is ${temperature.toFixed(2)}°C, below optimal range`,
        recommendation: 'Consider pre-conditioning battery before charging'
      });
    }

    return alerts;
  }

  async getFleetStatistics() {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const vehicleStats = await VehicleTelemetry.aggregate([
      {
        $match: {
          timestamp: { $gte: twentyFourHoursAgo }
        }
      },
      {
        $group: {
          _id: null,
          totalVehicles: { $addToSet: '$vehicleId' },
          totalDcDelivered: { $sum: '$kwhDeliveredDc' },
          avgBatteryTemp: { $avg: '$batteryTemp' },
          totalDataPoints: { $sum: 1 }
        }
      }
    ]);

    const meterStats = await MeterTelemetry.aggregate([
      {
        $match: {
          timestamp: { $gte: twentyFourHoursAgo }
        }
      },
      {
        $group: {
          _id: null,
          totalMeters: { $addToSet: '$meterId' },
          totalAcConsumed: { $sum: '$kwhConsumedAc' },
          avgVoltage: { $avg: '$voltage' },
          totalDataPoints: { $sum: 1 }
        }
      }
    ]);

    const vStats = vehicleStats[0] || { totalVehicles: [], totalDcDelivered: 0, avgBatteryTemp: 0, totalDataPoints: 0 };
    const mStats = meterStats[0] || { totalMeters: [], totalAcConsumed: 0, avgVoltage: 0, totalDataPoints: 0 };

    const efficiency = mStats.totalAcConsumed > 0 
      ? (vStats.totalDcDelivered / mStats.totalAcConsumed) * 100 
      : 0;

    return {
      fleet: {
        totalVehicles: vStats.totalVehicles.length,
        totalMeters: mStats.totalMeters.length,
        activeVehicles: vStats.totalVehicles.length
      },
      energy: {
        totalAcConsumed: parseFloat(mStats.totalAcConsumed.toFixed(2)),
        totalDcDelivered: parseFloat(vStats.totalDcDelivered.toFixed(2)),
        totalLoss: parseFloat((mStats.totalAcConsumed - vStats.totalDcDelivered).toFixed(2)),
        fleetEfficiency: parseFloat(efficiency.toFixed(2))
      },
      operationalMetrics: {
        vehicleDataPoints: vStats.totalDataPoints,
        meterDataPoints: mStats.totalDataPoints,
        avgBatteryTemp: parseFloat(vStats.avgBatteryTemp.toFixed(2)),
        avgVoltage: parseFloat(mStats.avgVoltage.toFixed(2))
      },
      period: {
        start: twentyFourHoursAgo,
        end: now
      }
    };
  }

  async getVehicleTrend(vehicleId, hours = 24) {
    const now = new Date();
    const startTime = new Date(now.getTime() - hours * 60 * 60 * 1000);

    const trendData = await VehicleTelemetry.find({
      vehicleId,
      timestamp: { $gte: startTime, $lte: now }
    })
    .sort({ timestamp: 1 })
    .select('soc kwhDeliveredDc batteryTemp timestamp')
    .limit(100);

    return {
      vehicleId,
      period: { start: startTime, end: now, hours },
      dataPoints: trendData.map(d => ({
        timestamp: d.timestamp,
        soc: d.soc,
        kwhDeliveredDc: d.kwhDeliveredDc,
        batteryTemp: d.batteryTemp
      }))
    };
  }
}

export default new AnalyticsService();
