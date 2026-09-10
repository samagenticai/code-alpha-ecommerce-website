require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/novacart_db';
const email = process.env.ADMIN_EMAIL || 'admin@novacart.com';
const password = process.env.ADMIN_PASSWORD || 'password123';

async function ensureAdmin() {
  await mongoose.connect(MONGO_URI);
  const existingAdmin = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (existingAdmin) {
    existingAdmin.role = 'admin';
    existingAdmin.isActive = true;
    await existingAdmin.save();
    console.log(`Admin account ready: ${existingAdmin.email}`);
  } else {
    const adminUser = await User.create({
      name: 'NovaCart Admin',
      email: email.toLowerCase(),
      password,
      role: 'admin',
      isActive: true,
    });
    console.log(`Admin account created: ${adminUser.email}`);
  }

  await mongoose.disconnect();
}

ensureAdmin().catch((error) => {
  console.error('Could not prepare admin account:', error.message);
  process.exitCode = 1;
});
