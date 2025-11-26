const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const apiRoutes = require('./src/routes/api');
const initCronJobs = require('./src/cron/scheduler');

dotenv.config();

const app = express();
// Render akan memberikan PORT secara otomatis di production
const PORT = process.env.PORT || 5000; 

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

// Health Check (Penting untuk Render health check)
app.get('/', (req, res) => {
  res.status(200).send('API Banking Lead Scoring is running...');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
  
  // Jalankan Cron Jobs untuk arsip otomatis
  if (typeof initCronJobs === 'function') {
      initCronJobs();
      console.log('Cron jobs initialized.');
  }
});

module.exports = app;