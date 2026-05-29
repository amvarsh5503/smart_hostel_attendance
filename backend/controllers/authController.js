const supabase = require('../supabase');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { id, password } = req.body; // id here is the student_id string
  console.log(`Login attempt for ID: ${id}`);

  try {
    const { data: user, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('student_id', id)
      .single();

    if (error) {
      console.log('User lookup error or user not found:', error.message);
    }

    if (user) {
      console.log('User found:', user.student_id);
      const isMatch = await bcrypt.compare(password, user.password);
      console.log('Password match:', isMatch);

      if (isMatch) {
        res.json({
          _id: user.id, // Supabase UUID
          id: user.student_id, // Logical ID (e.g., ADM-01)
          name: user.name,
          role: user.role,
          token: generateToken(user.id),
        });
        return;
      }
    }
    
    res.status(401).json({ message: 'Invalid ID or password' });
  } catch (error) {
    console.error('Login Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Private/Admin
const registerUser = async (req, res) => {
  const { id, name, password, role, faceDescriptor } = req.body;

  try {
    // Check if user exists
    const { data: existingUser } = await supabase
      .from('profiles')
      .select('student_id')
      .eq('student_id', id)
      .single();

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { data: user, error } = await supabase
      .from('profiles')
      .insert({
        student_id: id,
        name,
        password: hashedPassword,
        role: role || 'student',
        face_descriptor: faceDescriptor || null,
      })
      .select()
      .single();

    if (error) throw error;

    if (user) {
      res.status(201).json({
        _id: user.id,
        id: user.student_id,
        name: user.name,
        role: user.role,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Register Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  loginUser,
  registerUser,
};
