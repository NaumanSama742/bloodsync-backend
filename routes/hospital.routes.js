const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospital.controller');
const { verifyToken, isHospital } = require('../middleware/auth.middleware');

// Blood inventory routes
router.post(
  '/inventory',
  verifyToken,
  isHospital,
  hospitalController.addOrUpdateInventory
);

router.get(
  '/inventory',
  verifyToken,
  isHospital,
  hospitalController.getInventory
);

module.exports = router;

// Appointment routes
router.get(
  '/appointments',
  verifyToken,
  isHospital,
  hospitalController.getAppointments
);

router.put(
  '/appointments/:appointmentId',
  verifyToken,
  isHospital,
  hospitalController.updateAppointmentStatus
);

// Medical test & donor eligibility
router.post(
  '/medical-test',
  verifyToken,
  isHospital,
  hospitalController.addMedicalTest
);

