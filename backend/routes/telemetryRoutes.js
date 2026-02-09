import express from 'express';
import ingestionService from '../services/ingestionService.js';

const router = express.Router();

router.post('/ingest', async (req, res) => {
  try {
    const result = await ingestionService.ingestTelemetry(req.body);
    res.status(201).json({
      success: true,
      message: `${result.type} telemetry ingested successfully`,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/ingest/batch', async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Request body must be an array of telemetry records'
      });
    }

    const result = await ingestionService.ingestBatch(req.body);
    res.status(201).json({
      success: true,
      message: `Batch ingestion completed`,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/meters/current', async (req, res) => {
  try {
    const statuses = await ingestionService.getAllMeterStatuses();
    res.json({
      success: true,
      count: statuses.length,
      data: statuses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/vehicles/current', async (req, res) => {
  try {
    const statuses = await ingestionService.getAllVehicleStatuses();
    res.json({
      success: true,
      count: statuses.length,
      data: statuses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/meter/:meterId/current', async (req, res) => {
  try {
    const status = await ingestionService.getMeterStatus(req.params.meterId);
    if (!status) {
      return res.status(404).json({
        success: false,
        message: `Meter ${req.params.meterId} not found`
      });
    }
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/vehicle/:vehicleId/current', async (req, res) => {
  try {
    const status = await ingestionService.getVehicleStatus(req.params.vehicleId);
    if (!status) {
      return res.status(404).json({
        success: false,
        message: `Vehicle ${req.params.vehicleId} not found`
      });
    }
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
