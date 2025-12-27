const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { verifyToken, isUser } = require('../middleware/auth.middleware');

// View hospitals & inventory
router.get(
  '/hospitals',
  verifyToken,
  isUser,
  userController.getHospitals
);

// Book appointment
router.post(
  '/appointments',
  verifyToken,
  isUser,
  userController.bookAppointment
);

// Request blood
router.post(
  '/blood-request',
  verifyToken,
  isUser,
  userController.requestBlood
);

// Emergency request
router.post(
  '/emergency',
  verifyToken,
  isUser,
  userController.emergencyRequest
);

router.get(
  "/me",
  verifyToken,
  isUser,
  userController.getMyProfile
);


module.exports = router;
