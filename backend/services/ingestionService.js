import MeterTelemetry from '../models/MeterTelemetry.js';
import VehicleTelemetry from '../models/VehicleTelemetry.js';
import CurrentMeterStatus from '../models/CurrentMeterStatus.js';
import CurrentVehicleStatus from '../models/CurrentVehicleStatus.js';
import { validateTelemetry, meterTelemetrySchema, vehicleTelemetrySchema } from '../validators/telemetryValidator.js';

class IngestionService {
  
  async ingestTelemetry(data) {
    if (this.isMeterTelemetry(data)) {
      return await this.ingestMeterTelemetry(data);
    } else if (this.isVehicleTelemetry(data)) {
      return await this.ingestVehicleTelemetry(data);
    } else {
      throw new Error('Unknown telemetry type');
    }
  }

  async ingestBatch(telemetryArray) {
    const results = {
      success: 0,
      failed: 0,
      errors: []
    };

    for (const data of telemetryArray) {
      try {
        await this.ingestTelemetry(data);
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          data,
          error: error.message
        });
      }
    }

    return results;
  }

  async ingestMeterTelemetry(data) {
    const validatedData = validateTelemetry(data, meterTelemetrySchema);

    const historicalRecord = await MeterTelemetry.create(validatedData);

    const currentStatus = await CurrentMeterStatus.findOneAndUpdate(
      { meterId: validatedData.meterId },
      {
        meterId: validatedData.meterId,
        kwhConsumedAc: validatedData.kwhConsumedAc,
        voltage: validatedData.voltage,
        timestamp: validatedData.timestamp,
        lastUpdated: new Date()
      },
      { 
        upsert: true, 
        new: true,
        setDefaultsOnInsert: true 
      }
    );

    return {
      type: 'meter',
      historical: historicalRecord,
      current: currentStatus
    };
  }

  async ingestVehicleTelemetry(data) {
    const validatedData = validateTelemetry(data, vehicleTelemetrySchema);

    const historicalRecord = await VehicleTelemetry.create(validatedData);

    const isCharging = await this.detectChargingStatus(validatedData.vehicleId, validatedData.soc);

    const currentStatus = await CurrentVehicleStatus.findOneAndUpdate(
      { vehicleId: validatedData.vehicleId },
      {
        vehicleId: validatedData.vehicleId,
        soc: validatedData.soc,
        kwhDeliveredDc: validatedData.kwhDeliveredDc,
        batteryTemp: validatedData.batteryTemp,
        timestamp: validatedData.timestamp,
        lastUpdated: new Date(),
        isCharging
      },
      { 
        upsert: true, 
        new: true,
        setDefaultsOnInsert: true 
      }
    );

    return {
      type: 'vehicle',
      historical: historicalRecord,
      current: currentStatus
    };
  }

  async detectChargingStatus(vehicleId, currentSoc) {
    const previousStatus = await CurrentVehicleStatus.findOne({ vehicleId });
    
    if (!previousStatus) {
      return false;
    }

    return currentSoc > previousStatus.soc + 0.5;
  }

  isMeterTelemetry(data) {
    return data.hasOwnProperty('meterId') && 
           data.hasOwnProperty('kwhConsumedAc') && 
           data.hasOwnProperty('voltage');
  }

  isVehicleTelemetry(data) {
    return data.hasOwnProperty('vehicleId') && 
           data.hasOwnProperty('soc') && 
           data.hasOwnProperty('kwhDeliveredDc') &&
           data.hasOwnProperty('batteryTemp');
  }

  async getAllMeterStatuses() {
    return await CurrentMeterStatus.find().sort({ lastUpdated: -1 });
  }

  async getAllVehicleStatuses() {
    return await CurrentVehicleStatus.find().sort({ lastUpdated: -1 });
  }

  async getMeterStatus(meterId) {
    return await CurrentMeterStatus.findOne({ meterId });
  }

  async getVehicleStatus(vehicleId) {
    return await CurrentVehicleStatus.findOne({ vehicleId });
  }
}

export default new IngestionService();
