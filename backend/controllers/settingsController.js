const supabase = require('../supabase');

// @desc    Get Geofence Settings
// @route   GET /api/settings/geofence
// @access  Private/Admin
const getSettings = async (req, res) => {
  try {
    const { data: settings, error } = await supabase
      .from('settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;

    if (!settings) {
      // Create initial settings if none exist (id=1)
      const { data: newSettings, error: insertError } = await supabase
        .from('settings')
        .insert({ id: 1, lat: 0, lon: 0, radius: 50 })
        .select()
        .single();
      
      if (insertError) throw insertError;
      return res.json(newSettings);
    }

    res.json(settings);
  } catch (error) {
    console.error('Get Settings Error:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update Geofence Settings
// @route   POST /api/settings/geofence
// @access  Private/Admin
const updateSettings = async (req, res) => {
  const { lat, lon, radius } = req.body;

  try {
    const { data: settings, error } = await supabase
      .from('settings')
      .upsert({ id: 1, lat, lon, radius })
      .select()
      .single();

    if (error) throw error;
    res.json(settings);
  } catch (error) {
    console.error('Update Settings Error:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
