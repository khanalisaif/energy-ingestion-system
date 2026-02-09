import mongoose from 'mongoose';

const currentVehicleStatusSchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    required: true,
    unique: true,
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
    required: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  isCharging: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  collection: 'currentvehiclestatuses'
});

const CurrentVehicleStatus = mongoose.model('CurrentVehicleStatus', currentVehicleStatusSchema);

export default CurrentVehicleStatus;
