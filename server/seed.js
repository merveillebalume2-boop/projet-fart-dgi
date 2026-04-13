const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const seed = async () => {
  console.log('Connecting to MongoDB...');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected!');
    
    const email = 'admin@test.com';
    const existing = await User.findOne({ email });
    
    if (!existing) {
      console.log('Creating admin user...');
      const admin = new User({
        name: 'Admin Test',
        email: email,
        password: 'adminpassword',
        role: 'admin'
      });
      await admin.save();
      console.log('SUCCESS: Admin user created');
    } else {
      console.log('Admin user already exists');
      // Update password just in case
      existing.password = 'adminpassword';
      await existing.save();
      console.log('SUCCESS: Admin password reset');
    }
  } catch (error) {
    console.error('SEED ERROR:', error);
  } finally {
    mongoose.connection.close();
  }
};

seed();
