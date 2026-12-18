

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('Missing JWT_SECRET or MONGO_URI');
  process.exit(1);
}

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  'https://task-assignment-management-system.vercel.app'
];

// CORS configuration
app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^https:\/\/task-assignment-management-system-[a-z0-9-]+-mukundamadhu5-bot\.vercel\.app$/.test(origin)
    ) {
      return callback(null, true);
    }

    console.error('Blocked by CORS:', origin);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Middleware
app.use(express.json());

// Root API route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'Training Enrollment API'
  });
});

// API routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/trainings', require('./src/routes/trainings'));
app.use('/api/enrollments', require('./src/routes/enrollments'));

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.path}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'Origin not allowed by CORS'
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start server after MongoDB connection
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

