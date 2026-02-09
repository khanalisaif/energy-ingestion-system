import mongoose from 'mongoose';

const vehicleTelemetrySchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    required: true,
    index: true
  },
  soc: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  kwhDeliveredDc: {
    type: Number,
    required: true,
    min: 0
  },
  batteryTemp: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'vehicletelemetries'
});

vehicleTelemetrySchema.index({ vehicleId: 1, timestamp: -1 });

const VehicleTelemetry = mongoose.model('VehicleTelemetry', vehicleTelemetrySchema);

export default VehicleTelemetry;
