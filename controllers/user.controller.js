const db = require('../config/db');

// 1️⃣ GET HOSPITALS & INVENTORY
exports.getHospitals = (req, res) => {
  const sql = `
    SELECT h.hospital_id, h.name, h.address,
           b.blood_group, b.units_available
    FROM hospitals h
    LEFT JOIN blood_inventory b
      ON h.hospital_id = b.hospital_id
    WHERE h.verified = 1
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// 2️⃣ BOOK APPOINTMENT (CHECK ELIGIBILITY)
exports.bookAppointment = (req, res) => {
  const userId = req.user.id;
  const { hospital_id, date, time } = req.body;

  if (!hospital_id || !date || !time) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const checkEligibilitySql = `
    SELECT is_eligible FROM users WHERE user_id = ?
  `;

  db.query(checkEligibilitySql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (!result[0].is_eligible) {
      return res.status(403).json({
        message: 'You are not eligible to donate blood'
      });
    }

    const insertSql = `
      INSERT INTO appointments (user_id, hospital_id, date, time)
      VALUES (?, ?, ?, ?)
    `;

    db.query(insertSql, [userId, hospital_id, date, time], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Appointment booked successfully' });
    });
  });
};

// 3️⃣ REQUEST BLOOD
exports.requestBlood = (req, res) => {
  const userId = req.user.id;
  const { blood_group, quantity, urgency_level } = req.body;

  if (!blood_group || !quantity) {
    return res.status(400).json({ message: 'Blood group and quantity required' });
  }

  const sql = `
    INSERT INTO blood_requests
    (user_id, blood_group, quantity, urgency_level)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [userId, blood_group, quantity, urgency_level || 'low'], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Blood request submitted successfully' });
  });
};

// 4️⃣ EMERGENCY BLOOD REQUEST
exports.emergencyRequest = (req, res) => {
  const userId = req.user.id;
  const { blood_group, message } = req.body;

  if (!blood_group) {
    return res.status(400).json({ message: 'Blood group required' });
  }

  const sql = `
    INSERT INTO emergency_alerts (user_id, blood_group, message)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [userId, blood_group, message], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Emergency alert sent successfully' });
  });
};

// GET LOGGED-IN USER PROFILE
exports.getMyProfile = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT full_name, email, blood_group
    FROM users
    WHERE user_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result[0]);
  });
};
