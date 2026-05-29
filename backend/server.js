require('dotenv').config();
const express = require('express');
const cors = require('cors');
const supabase = require('./supabase');

const { loginUser, registerUser } = require('./controllers/authController');
const { markAttendance, getAttendanceLogs } = require('./controllers/attendanceController');
const { getSettings, updateSettings } = require('./controllers/settingsController');
const { protect, admin } = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Basic Heartbeat
app.get('/', (req, res) => res.send('Smart Hostel API is running (Supabase Mode)'));

// Routes
// Auth
app.post('/api/auth/login', loginUser);
app.post('/api/auth/register', protect, admin, registerUser);

// Attendance & Logs
app.post('/api/attendance/mark', protect, markAttendance);
app.get('/api/attendance/logs', protect, getAttendanceLogs);

// Settings
app.get('/api/settings/geofence', protect, admin, getSettings);
app.post('/api/settings/geofence', protect, admin, updateSettings);

const PORT = process.env.PORT || 5000;

// Verify Supabase Connection at Startup
const startServer = async () => {
  try {
    // A simple query to test connection
    const { data, error } = await supabase.from('settings').select('*').limit(1);
    
    if (error) {
           if (error.code === 'PGRST116' || error.message.includes('relation "settings" does not exist')) {
        console.warn('Connected to Supabase, but "settings" table is missing. Run the migration SQL.');
      } else {
        throw error;
      }
    }

    console.log('Supabase connection verified.');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Startup Error:', err.message);
    console.log('\n--- IMPORTANT ---');
    console.log('Ensure you have added SUPABASE_URL and SUPABASE_KEY to your .env file.');
    console.log('Also ensure you have run the schema SQL in your Supabase SQL Editor.');
    console.log('-----------------\n');
    
    // Fallback for development: allow server to start so user can fix env vars
    app.listen(PORT, () => console.log(`Server running on port ${PORT} (Degraded Mode: Fix Supabase connection)`));
  }
};

startServer();
