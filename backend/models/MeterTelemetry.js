import mongoose from 'mongoose';

const meterTelemetrySchema = new mongoose.Schema({
  meterId: {
    type: String,
    required: true,
    index: true
  },
  kwhConsumedAc: {
    type: Number,
    required: true,
    min: 0
  },
  voltage: {
    type: Number,
    required: true,
    min: 0
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'metertelemetries'
});

meterTelemetrySchema.index({ meterId: 1, timestamp: -1 });

const MeterTelemetry = mongoose.model('MeterTelemetry', meterTelemetrySchema);

export default MeterTelemetry;
