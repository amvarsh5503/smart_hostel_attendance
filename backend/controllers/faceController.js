const supabase = require('../supabase');

// Helper to calculate Euclidean distance
const calculateEuclideanDistance = (desc1, desc2) => {
  if (!desc1 || !desc2 || desc1.length !== desc2.length) return Infinity;
  let sum = 0;
  for (let i = 0; i < desc1.length; i++) {
    sum += Math.pow(desc1[i] - desc2[i], 2);
  }
  return Math.sqrt(sum);
};

// @desc    Verify face descriptor against user's stored descriptor
// @route   POST /api/face/verify
// @access  Private
const verifyFace = async (req, res) => {
  const { id: student_id, descriptor } = req.body;

  if (!descriptor || !Array.isArray(descriptor) || descriptor.length !== 128) {
    return res.status(400).json({ message: 'Invalid face descriptor' });
  }

  try {
    const { data: user, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('student_id', student_id)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.face_descriptor || user.face_descriptor.length !== 128) {
      return res.status(400).json({ message: 'User has no face data registered' });
    }

    const distance = calculateEuclideanDistance(descriptor, user.face_descriptor);

    // Threshold is 0.4
    if (distance <= 0.4) {
      return res.json({ 
        match: true, 
        distance, 
        message: 'Face verification successful' 
      });
    } else {
      return res.status(401).json({ 
        match: false, 
        distance, 
        message: 'Face verification failed' 
      });
    }

  } catch (error) {
    console.error('Face Verify Error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  verifyFace,
};
