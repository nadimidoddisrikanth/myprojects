const express = require('express');
const router = express.Router();
const ImpactController = require('../controllers/impactController');

router.get('/', ImpactController.getImpactStats);

module.exports = router;
