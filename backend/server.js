const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Pastikan path ini sesuai dengan struktur folder Anda
// Jika file ada di dalam folder src, gunakan './src/routes/api'
// Jika file ada di root backend/routes, gunakan './routes/api'
const apiRoutes = require('./routes/api'); 
const initCronJobs = require('./cron/scheduler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'https://a25-cs-075-predictive-lead-scoring.vercel.app', // Domain Vercel Utama
  'https://a25-cs-075-predictive-lead-scoring-portal-for-bankin.vercel.app' // Domain Alternatif
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      if (origin.endsWith('.vercel.app')) {
          return callback(null, true);
      }
      
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true, // Izinkan cookie/header otentikasi
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json()); // Parsing body JSON

// Routes
app.use('/api', apiRoutes);

// Health Check
app.get('/', (req, res) => {
  res.status(200).send('API Banking Lead Scoring is running...');
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
  
  // Jalankan Cron Jobs
  if (typeof initCronJobs === 'function') {
      initCronJobs();
      console.log('Cron jobs initialized.');
  }
});

module.exports = app;