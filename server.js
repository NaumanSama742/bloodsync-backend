const cors = require("cors");
const express = require('express');
  const dotenv = require('dotenv');
  const db = require('./config/db');

  const authRoutes = require('./routes/auth.routes');
  const hospitalRoutes = require('./routes/hospital.routes');
  const userRoutes = require('./routes/user.routes');

  dotenv.config();

  const app = express();
app.use(cors());
  // Middleware
  app.use(express.json());

  // ✅ REGISTER ROUTES (THIS WAS MISSING)
  app.use('/api/auth', authRoutes);
  app.use('/api/hospital', hospitalRoutes);
  app.use('/api/user', userRoutes);

  app.get('/test', (req, res) => {
    res.json({ message: 'TEST ROUTE IS WORKING' });
  });
  // Health / DB test route
  app.get('/db-test', (req, res) => {
    db.query('SELECT 1', (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        message: 'Database query successful',
        result
      });
    });
  });

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
