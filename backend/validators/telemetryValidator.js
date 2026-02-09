import Joi from 'joi';

export const meterTelemetrySchema = Joi.object({
  meterId: Joi.string().required(),
  kwhConsumedAc: Joi.number().min(0).required(),
  voltage: Joi.number().min(0).required(),
  timestamp: Joi.date().iso().required()
});

export const vehicleTelemetrySchema = Joi.object({
  vehicleId: Joi.string().required(),
  soc: Joi.number().min(0).max(100).required(),
  kwhDeliveredDc: Joi.number().min(0).required(),
  batteryTemp: Joi.number().required(),
  timestamp: Joi.date().iso().required()
});

export const validateTelemetry = (data, schema) => {
  const { error, value } = schema.validate(data);
  if (error) {
    throw new Error(error.details[0].message);
  }
  return value;
};
