const express = require('express');
const { getSijanTelemetry } = require('../services/sijanMqttService');

const router = express.Router();

router.get('/sijan', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, ...getSijanTelemetry() });
});

module.exports = router;
