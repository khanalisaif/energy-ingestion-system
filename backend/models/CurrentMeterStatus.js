import mongoose from 'mongoose';

const currentMeterStatusSchema = new mongoose.Schema({
  meterId: {
    type: String,
    required: true,
    unique: true,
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
    required: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: 'currentmeterstatuses'
});

const CurrentMeterStatus = mongoose.model('CurrentMeterStatus', currentMeterStatusSchema);

export default CurrentMeterStatus;
