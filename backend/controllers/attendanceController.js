const supabase = require('../supabase');

// Helper to calculate Euclidean distance (Face Matching)
const calculateEuclideanDistance = (desc1, desc2) => {
  if (!desc1 || !desc2 || desc1.length !== desc2.length) return Infinity;
  let sum = 0;
  for (let i = 0; i < desc1.length; i++) {
    sum += Math.pow(desc1[i] - desc2[i], 2);
  }
  return Math.sqrt(sum);
};

// Helper to calculate GPS distance (Haversine Formula) in meters
const getDistanceFromLatLonInM = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Radius of the earth in m
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d;
};

// @desc    Mark Student Attendance
// @route   POST /api/attendance/mark
// @access  Private
const markAttendance = async (req, res) => {
  const { id: student_id, descriptor, location } = req.body; // id here is the logical student_id string
  
  try {
    // 1. Fetch User and Settings in parallel
    const [userRes, settingsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('student_id', student_id).single(),
      supabase.from('settings').select('*').eq('id', 1).single()
    ]);

    const user = userRes.data;
    const settings = settingsRes.data;

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!settings) return res.status(500).json({ message: 'System Geofence not configured' });

    // 2. Face Verification
    if (!descriptor || descriptor.length !== 128) {
        return res.status(400).json({ message: 'Invalid face descriptor submitted' });
    }
    if (!user.face_descriptor) {
        return res.status(400).json({ message: 'No biometric data on file. Please contact your admin to register your face.' });
    }
    const faceDistance = calculateEuclideanDistance(descriptor, user.face_descriptor);
    
    // 3. Geofence Verification
    // If geofence is at 0,0 it means it hasn't been configured yet — skip the check.
    const geofenceConfigured = settings.lat !== 0 || settings.lon !== 0;
    const geoDistance = geofenceConfigured
      ? getDistanceFromLatLonInM(location.lat, location.lon, settings.lat, settings.lon)
      : 0;

    let status = 'Present';
    let reason = 'Identity & Location Verified';
    let isMatch = true;

    if (faceDistance > 0.4) {
        status = 'Failed';
        reason = 'Face Mismatch';
        isMatch = false;
    } else if (geofenceConfigured && geoDistance > settings.radius) {
        status = 'Failed';
        reason = `Out of Bounds (${geoDistance.toFixed(1)}m away)`;
        isMatch = false;
    } else if (!geofenceConfigured) {
        reason = 'Identity Verified (Geofence not configured)';
    }

    // 4. Save Attendance Record
    const { data: record, error: insertError } = await supabase
        .from('attendance')
        .insert({
            student_profile_id: user.id, // Supabase UUID
            lat: location.lat,
            lon: location.lon,
            status,
            reason
        })
        .select()
        .single();

    if (insertError) throw insertError;

    if (!isMatch) {
        return res.status(401).json({ 
            message: reason, 
            match: false, 
            record 
        });
    }

    res.status(201).json({
        message: 'Attendance marked successfully',
        match: true,
        record
    });

  } catch (error) {
    console.error('Mark Attendance Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get Attendance History
// @route   GET /api/attendance/logs
// @access  Private
const getAttendanceLogs = async (req, res) => {
  try {
    let query = supabase
        .from('attendance')
        .select(`
            *,
            student:profiles(student_id, name, role)
        `)
        .order('timestamp', { ascending: false });
    
    // If student, only show their own logs.
    if (req.user.role === 'student') {
        query = query.eq('student_profile_id', req.user.id);
    }

    const { data: logs, error } = await query;

    if (error) throw error;
        
    // Format logs to match previous structure if necessary (rename profiles back to student)
    // Supabase returns it as an object 'student: {...}' when using the join syntax above
    res.json(logs);
  } catch (error) {
    console.error('Get Logs Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  markAttendance,
  getAttendanceLogs,
};
