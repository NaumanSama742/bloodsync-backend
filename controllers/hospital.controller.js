const db = require('../config/db');

// ADD or UPDATE BLOOD INVENTORY
exports.addOrUpdateInventory = (req, res) => {
  const { blood_group, units_available } = req.body;
  const hospitalId = req.user.id;

  if (!blood_group || units_available == null) {
    return res.status(400).json({ message: 'Blood group and units are required' });
  }

  const checkSql = `
    SELECT * FROM blood_inventory
    WHERE hospital_id = ? AND blood_group = ?
  `;

  db.query(checkSql, [hospitalId, blood_group], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length > 0) {
      // Update existing record
      const updateSql = `
        UPDATE blood_inventory
        SET units_available = ?
        WHERE hospital_id = ? AND blood_group = ?
      `;

      db.query(updateSql, [units_available, hospitalId, blood_group], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Blood inventory updated successfully' });
      });
    } else {
      // Insert new record
      const insertSql = `
        INSERT INTO blood_inventory (hospital_id, blood_group, units_available)
        VALUES (?, ?, ?)
      `;

      db.query(insertSql, [hospitalId, blood_group, units_available], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Blood inventory added successfully' });
      });
    }
  });
};

// GET BLOOD INVENTORY
exports.getInventory = (req, res) => {
  const hospitalId = req.user.id;

  const sql = `
    SELECT blood_group, units_available
    FROM blood_inventory
    WHERE hospital_id = ?
  `;

  db.query(sql, [hospitalId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// GET ALL APPOINTMENTS FOR HOSPITAL
exports.getAppointments = (req, res) => {
  const hospitalId = req.user.id;

  const sql = `
    SELECT a.appointment_id, a.date, a.time, a.status,
           u.full_name, u.blood_group
    FROM appointments a
    JOIN users u ON a.user_id = u.user_id
    WHERE a.hospital_id = ?
    ORDER BY a.date DESC
  `;

  db.query(sql, [hospitalId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// UPDATE APPOINTMENT STATUS
exports.updateAppointmentStatus = (req, res) => {
  const hospitalId = req.user.id;
  const { appointmentId } = req.params;
  const { status } = req.body;

  if (!['approved', 'cancelled', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const sql = `
    UPDATE appointments
    SET status = ?
    WHERE appointment_id = ? AND hospital_id = ?
  `;

  db.query(sql, [status, appointmentId, hospitalId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json({ message: `Appointment ${status} successfully` });
  });
};

// ADD MEDICAL TEST & UPDATE DONOR ELIGIBILITY
exports.addMedicalTest = (req, res) => {
  const hospitalId = req.user.id;

  const {
    user_id,
    blood_sugar_level,
    hemoglobin_level,
    blood_pressure,
    disease_detected,
    test_result,
    remarks
  } = req.body;

  if (!user_id || !test_result) {
    return res.status(400).json({
      message: 'user_id and test_result are required'
    });
  }

  const insertTestSql = `
    INSERT INTO donor_medical_tests
    (user_id, hospital_id, blood_sugar_level, hemoglobin_level,
     blood_pressure, disease_detected, test_result, remarks, test_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE())
  `;

  db.query(
    insertTestSql,
    [
      user_id,
      hospitalId,
      blood_sugar_level,
      hemoglobin_level,
      blood_pressure,
      disease_detected,
      test_result,
      remarks
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // ❌ UNFIT → permanently block donor
      if (test_result === 'unfit') {
        const blockUserSql = `
          UPDATE users
          SET is_eligible = false,
              ineligible_reason = ?,
              last_screened_at = NOW()
          WHERE user_id = ?
        `;

        db.query(
          blockUserSql,
          [disease_detected || 'Medical condition detected', user_id],
          (err) => {
            if (err) return res.status(500).json({ error: err.message });

            return res.json({
              message: 'Medical test saved. Donor permanently marked UNFIT'
            });
          }
        );
      } else {
        // ✅ FIT donor
        const allowUserSql = `
          UPDATE users
          SET is_eligible = true,
              ineligible_reason = NULL,
              last_screened_at = NOW()
          WHERE user_id = ?
        `;

        db.query(allowUserSql, [user_id], (err) => {
          if (err) return res.status(500).json({ error: err.message });

          res.json({
            message: 'Medical test saved. Donor marked FIT'
          });
        });
      }
    }
  );
};
