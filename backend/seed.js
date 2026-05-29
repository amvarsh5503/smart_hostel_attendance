require('dotenv').config();
const bcrypt = require('bcryptjs');
const supabase = require('./supabase');

const seedDatabase = async () => {
  try {
    console.log('Starting Supabase seeding (Reset Mode)...');

    // 1. Create/Reset Admin User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin', salt);

    const { error: userError } = await supabase
      .from('profiles')
      .upsert([
        {
          student_id: 'ADM-01',
          name: 'Master Admin',
          password: hashedPassword,
          role: 'admin',
          face_descriptor: null
        },
        {
          student_id: 'ST-01',
          name: 'Test Student',
          password: hashedPassword, // 'admin' for simplicity in test
          role: 'student',
          face_descriptor: null
        }
      ], { onConflict: 'student_id' });

    if (userError) throw userError;
    console.log('Admin ADM-01 created or password reset to "admin".');

    // 2. Initialize/Reset Settings
    const { error: settingsError } = await supabase
        .from('settings')
        .upsert({
            id: 1,
            lat: 0,
            lon: 0,
            radius: 50
        }, { onConflict: 'id' });
    
    if (settingsError) throw settingsError;
    console.log('System settings initialized/reset.');

    console.log('Seed successful!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
