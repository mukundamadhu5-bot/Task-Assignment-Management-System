
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('Missing JWT_SECRET or MONGO_URI in environment variables');
  process.exit(1);
}

const app = express();

// Allowed frontend domains
const allowedOrigins = [
  'http://localhost:5173',
  'https://task-assignment-management-system.vercel.app'
];

// CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error('Not allowed by CORS:', origin);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// JSON middleware
app.use(express.json());

// Backend health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Training Enrollment API'
  });
});

// API routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/trainings', require('./src/routes/trainings'));
app.use('/api/enrollments', require('./src/routes/enrollments'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      message: 'Origin not allowed by CORS'
    });
  }

  res.status(500).json({
    message: 'Internal server error'
  });
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  });

