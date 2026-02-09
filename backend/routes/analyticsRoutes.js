import express from 'express';
import analyticsService from '../services/analyticsService.js';

const router = express.Router();

router.get('/performance/:vehicleId', async (req, res) => {
  try {
    const analytics = await analyticsService.getVehiclePerformance(req.params.vehicleId);
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/fleet', async (req, res) => {
  try {
    const stats = await analyticsService.getFleetStatistics();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/trend/:vehicleId', async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const trend = await analyticsService.getVehicleTrend(req.params.vehicleId, hours);
    res.json({
      success: true,
      data: trend
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
