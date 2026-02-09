import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MeterTelemetry from '../models/MeterTelemetry.js';
import VehicleTelemetry from '../models/VehicleTelemetry.js';
import CurrentMeterStatus from '../models/CurrentMeterStatus.js';
import CurrentVehicleStatus from '../models/CurrentVehicleStatus.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
  } catch (error) {
    process.exit(1);
  }
};

const generateMeterTelemetry = (meterId, timestamp) => ({
  meterId,
  kwhConsumedAc: parseFloat((Math.random() * 10 + 5).toFixed(2)),
  voltage: parseFloat((220 + Math.random() * 20).toFixed(2)),
  timestamp
});

const generateVehicleTelemetry = (vehicleId, timestamp, previousSoc = 50) => {
  const socChange = Math.random() * 2 - 0.5;
  const newSoc = Math.min(100, Math.max(0, previousSoc + socChange));
  
  return {
    vehicleId,
    soc: parseFloat(newSoc.toFixed(2)),
    kwhDeliveredDc: parseFloat((Math.random() * 8 + 3).toFixed(2)),
    batteryTemp: parseFloat((25 + Math.random() * 15).toFixed(2)),
    timestamp
  };
};

const seedDatabase = async () => {
  try {
    await MeterTelemetry.deleteMany({});
    await VehicleTelemetry.deleteMany({});
    await CurrentMeterStatus.deleteMany({});
    await CurrentVehicleStatus.deleteMany({});

    const now = new Date();
    const meterIds = ['METER-001', 'METER-002', 'METER-003', 'METER-004', 'METER-005'];
    const vehicleIds = ['VEH-001', 'VEH-002', 'VEH-003', 'VEH-004', 'VEH-005'];
    
    const meterTelemetries = [];
    const vehicleTelemetries = [];
    const vehicleSocMap = {};

    vehicleIds.forEach(id => {
      vehicleSocMap[id] = 50 + Math.random() * 30;
    });

    const totalMinutes = 24 * 60;
    const interval = 5;
    const dataPoints = totalMinutes / interval;

    for (let i = 0; i < dataPoints; i++) {
      const timestamp = new Date(now.getTime() - (dataPoints - i) * interval * 60 * 1000);

      meterIds.forEach(meterId => {
        meterTelemetries.push(generateMeterTelemetry(meterId, timestamp));
      });

      vehicleIds.forEach(vehicleId => {
        const telemetry = generateVehicleTelemetry(vehicleId, timestamp, vehicleSocMap[vehicleId]);
        vehicleSocMap[vehicleId] = telemetry.soc;
        vehicleTelemetries.push(telemetry);
      });
    }

    await MeterTelemetry.insertMany(meterTelemetries);

    await VehicleTelemetry.insertMany(vehicleTelemetries);

    const currentMeterStatuses = meterIds.map(meterId => {
      const latest = meterTelemetries.filter(m => m.meterId === meterId).pop();
      return {
        meterId,
        kwhConsumedAc: latest.kwhConsumedAc,
        voltage: latest.voltage,
        timestamp: latest.timestamp,
        lastUpdated: new Date()
      };
    });

    const currentVehicleStatuses = vehicleIds.map(vehicleId => {
      const latest = vehicleTelemetries.filter(v => v.vehicleId === vehicleId).pop();
      return {
        vehicleId,
        soc: latest.soc,
        kwhDeliveredDc: latest.kwhDeliveredDc,
        batteryTemp: latest.batteryTemp,
        timestamp: latest.timestamp,
        lastUpdated: new Date(),
        isCharging: latest.soc > 70
      };
    });

    await CurrentMeterStatus.insertMany(currentMeterStatuses);
    await CurrentVehicleStatus.insertMany(currentVehicleStatuses);

    process.exit(0);
  } catch (error) {
    process.exit(1);
  }
};

connectDB().then(seedDatabase);
