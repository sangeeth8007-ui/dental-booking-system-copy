const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const kpiRoutes = require('./routes/kpiRoutes');
const analysisRoutes = require('./routes/analysisRoutes');
const chartsRoutes = require('./routes/chartsRoutes');

const { protect } = require('./middleware/authMiddleware');

const app = express();

app.use(cors());
app.use(express.json());

// Public routes (no auth needed)
app.use('/api/auth', authRoutes);

// Protected routes (JWT required)
app.use('/api/doctors', protect, doctorRoutes);
app.use('/api/kpi', protect, kpiRoutes);
app.use('/api/analysis', protect, analysisRoutes);
app.use('/api/charts', protect, chartsRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
