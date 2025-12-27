const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/user/register', authController.userRegister);
router.post('/user/login', authController.userLogin);
router.post('/hospital/login', authController.hospitalLogin);

module.exports = router;
