const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDatabase = require('./config/db');
const publicRoutes = require('./routes/publicRoutes');
const startReminderJob = require('./jobs/reminderJob');
const Booking = require('./models/Booking');
const ensureClinicSpecialties = require('./services/clinicSetup');

const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  },
}));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ClinicFlow Integrated API' });
});

app.use('/api', publicRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: 'المسار المطلوب غير موجود.' });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'بعض البيانات المدخلة غير صحيحة.' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'المعرّف المستخدم غير صحيح.' });
  }
  return res.status(500).json({ message: 'حدث خطأ في الخادم. حاول مرة أخرى.' });
});

async function startServer() {
  try {
    await connectDatabase();
    await ensureClinicSpecialties();
    await Booking.init();

    app.listen(port, '127.0.0.1', () => {
      console.log(`ClinicFlow Integrated API running on http://127.0.0.1:${port}`);
    });

    if (process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD) {
      startReminderJob();
    } else {
      console.warn('Email reminders are disabled. Configure Gmail settings in backend/.env to enable them.');
    }
  } catch (error) {
    console.error('Could not start ClinicFlow API:', error.message);
    process.exit(1);
  }
}

startServer();
