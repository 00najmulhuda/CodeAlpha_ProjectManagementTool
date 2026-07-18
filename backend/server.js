const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Initializes the SQLite database and creates tables if they don't exist
require('./config/database');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const commentRoutes = require('./routes/commentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/comments', commentRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'TaskFlow API is running.' });
});

// ---------------------------------------------------------------------
// Serve frontend (static files)
// ---------------------------------------------------------------------
const FRONTEND_PATH = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_PATH));

app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_PATH, 'index.html'));
});

// Fallback for direct navigation to frontend HTML pages
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const requestedFile = path.join(FRONTEND_PATH, req.path);
  res.sendFile(requestedFile, (err) => {
    if (err) res.status(404).sendFile(path.join(FRONTEND_PATH, 'index.html'));
  });
});

// ---------------------------------------------------------------------
// Global error handler
// ---------------------------------------------------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`TaskFlow server running at http://localhost:${PORT}`);
});
