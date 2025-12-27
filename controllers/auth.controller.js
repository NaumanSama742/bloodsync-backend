const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// USER REGISTER
exports.userRegister = (req, res) => {
  const {
  full_name,
  email,
  password,
  phone,
  blood_group,
  gender,
  dob,
  latitude,
  longitude
} = req.body;


  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const sql = `
  INSERT INTO users
  (full_name, email, password, phone, blood_group, gender, dob, latitude, longitude)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`;
db.query(
  sql,
  [
    full_name,
    email,
    hashedPassword,
    phone,
    blood_group,
    gender,
    dob,
    latitude,
    longitude
  ],
  (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ message: "Email already registered" });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "User registered successfully" });
  }
);
};

// USER LOGIN
exports.userLogin = (req, res) => {
  const { email, password } = req.body;

  const sql = `SELECT * FROM users WHERE email = ?`;

  db.query(sql, [email], (err, result) => {
    if (err || result.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.user_id, role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token
    });
  });
};

// HOSPITAL LOGIN
exports.hospitalLogin = (req, res) => {
  const { email, password } = req.body;

  const sql = `SELECT * FROM hospitals WHERE email = ?`;

  db.query(sql, [email], (err, result) => {
    if (err || result.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const hospital = result[0];
    const isMatch = bcrypt.compareSync(password, hospital.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: hospital.hospital_id, role: 'hospital' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Hospital login successful',
      token
    });
  });
};
