const mongoose = require('mongoose');

const rateConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    electricityRate: { type: Number, required: true, min: 0, default: 12.5 },
    waterDeliveryRate: { type: Number, required: true, min: 0, default: 35 },
    waterBillRate: { type: Number, required: true, min: 0, default: 150 },
  },
  { timestamps: true },
);

module.exports = mongoose.model('RateConfig', rateConfigSchema);
