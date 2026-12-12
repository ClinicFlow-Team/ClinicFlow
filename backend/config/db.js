const mongoose = require('mongoose');

async function connectDatabase() {
  const databaseUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clinicflow';
  await mongoose.connect(databaseUrl);
  console.log('MongoDB connected successfully.');
}

module.exports = connectDatabase;
