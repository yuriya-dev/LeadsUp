const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const apiRoutes = require('./routes/api');
const initCronJobs = require('./cron/schedular');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Mengizinkan frontend mengakses backend
app.use(express.json()); // Parsing body JSON

// Routes
app.use('/api', apiRoutes);

// Health Check
app.get('/', (req, res) => {
  res.send('API Banking Lead Scoring is running...');
});

// Start Server
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
    if (typeof initCronJobs === 'function') initCronJobs(); 
  });
}

module.exports = app;