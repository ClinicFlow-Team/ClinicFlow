require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('./config/db');
const Specialty = require('./models/Specialty');
const Doctor = require('./models/Doctor');
const Booking = require('./models/Booking');
const { cairoDateTimeToUtc } = require('./utils/dateTime');

async function seed() {
  await connectDatabase();
  await Specialty.deleteMany({});
  await Doctor.deleteMany({});
  await Booking.deleteMany({});

  const specialties = await Specialty.insertMany([
    {
      slug: 'dentistry',
      name: 'طب الأسنان',
      enName: 'Dentistry',
      icon: 'dentistry',
      description: 'علاج وتجميل الأسنان، تنظيف اللثة، والتركيبات الحديثة ورعاية الفم الشاملة.',
    },
    {
      slug: 'pediatrics',
      name: 'طب الأطفال',
      enName: 'Pediatrics',
      icon: 'child_care',
      description: 'متابعة نمو الطفل، التطعيمات الدورية، وعلاج أمراض الطفولة وحديثي الولادة.',
    },
    {
      slug: 'orthopedics',
      name: 'طب العظام',
      enName: 'Orthopedics',
      icon: 'orthopedics',
      description: 'تشخيص وعلاج آلام المفاصل والعمود الفقري وإصابات الملاعب والتأهيل.',
    },
    {
      slug: 'cardiology',
      name: 'قلب وأوعية دموية',
      enName: 'Cardiology & Vascular Medicine',
      icon: 'cardiology',
      description: 'تشخيص أمراض القلب والأوعية الدموية ومتابعة ضغط الدم وإجراء الفحوصات اللازمة.',
    },
    {
      slug: 'internal-medicine',
      name: 'باطنة وصدر',
      enName: 'Internal & Chest Medicine',
      icon: 'pulmonology',
      description: 'متابعة الأمراض الباطنية وأمراض الجهاز التنفسي والصدر.',
    },
  ]);

  const specMap = Object.fromEntries(specialties.map((s) => [s.slug, s._id]));

  const doctors = await Doctor.insertMany([
    {
      name: 'د. أحمد فوزي',
      title: 'استشاري طب وجراحة الأسنان',
      specialty: specMap.dentistry,
      email: 'ahmed@clinicflow.com',
      password: '123',
      yearsOfExperience: 12,
      rating: 4.9,
      reviewsCount: 215,
      fee: 300,
      location: 'القاهرة، مصر',
      imageUrl: '/doctor-ahmed.jpg',
      bio: 'خبرة 12 عاماً في زراعة الأسنان وتجميل الابتسامة وعلاج الجذور بأحدث التقنيات الرقمية.',
      availability: [
        { dayOfWeek: 6, dayName: 'السبت', startTime: '09:00', endTime: '13:00', slotMinutes: 30 },
        { dayOfWeek: 1, dayName: 'الإثنين', startTime: '16:00', endTime: '20:00', slotMinutes: 30 },
        { dayOfWeek: 3, dayName: 'الأربعاء', startTime: '10:00', endTime: '14:00', slotMinutes: 30 },
      ],
    },
    {
      name: 'د. سارة محمود',
      title: 'أخصائية تقويم وتجميل الأسنان',
      specialty: specMap.dentistry,
      email: 'sara@clinicflow.com',
      password: '123',
      yearsOfExperience: 9,
      rating: 4.8,
      reviewsCount: 178,
      fee: 280,
      location: 'القاهرة، مصر',
      imageUrl: '/doctor-sara.jpg',
      bio: 'متخصصة في التقويم الشفاف وتبييض الأسنان بالليزر وعلاج حساسية اللثة.',
      availability: [
        { dayOfWeek: 0, dayName: 'الأحد', startTime: '10:00', endTime: '14:00', slotMinutes: 30 },
        { dayOfWeek: 2, dayName: 'الثلاثاء', startTime: '17:00', endTime: '21:00', slotMinutes: 30 },
      ],
    },
    {
      name: 'د. نورا علي',
      title: 'استشارية طب الأطفال وحديثي الولادة',
      specialty: specMap.pediatrics,
      email: 'noura@clinicflow.com',
      password: '123',
      yearsOfExperience: 11,
      rating: 5.0,
      reviewsCount: 310,
      fee: 320,
      location: 'القاهرة، مصر',
      imageUrl: '/doctor-noura.jpg',
      bio: 'متابعة شاملة لنمو الأطفال والتغذية السليمة وعلاج حساسية الصدر والتطعيمات.',
      availability: [
        { dayOfWeek: 6, dayName: 'السبت', startTime: '10:00', endTime: '14:00', slotMinutes: 30 },
        { dayOfWeek: 0, dayName: 'الأحد', startTime: '11:00', endTime: '15:00', slotMinutes: 30 },
        { dayOfWeek: 4, dayName: 'الخميس', startTime: '10:00', endTime: '14:00', slotMinutes: 30 },
      ],
    },
    {
      name: 'د. عمر إبراهيم',
      title: 'استشاري جراحة العظام والمفاصل',
      specialty: specMap.orthopedics,
      email: 'omar@clinicflow.com',
      password: '123',
      yearsOfExperience: 15,
      rating: 4.9,
      reviewsCount: 240,
      fee: 400,
      location: 'القاهرة، مصر',
      imageUrl: '/doctor-omar.jpg',
      bio: 'زمالة جراحة المناظير وإصابات الملاعب وآلام العمود الفقري والمفاصل.',
      availability: [
        { dayOfWeek: 1, dayName: 'الإثنين', startTime: '12:00', endTime: '16:00', slotMinutes: 30 },
        { dayOfWeek: 3, dayName: 'الأربعاء', startTime: '16:00', endTime: '20:00', slotMinutes: 30 },
      ],
    },
    {
      name: 'د. ليلى محمد',
      title: 'استشارية أمراض القلب والأوعية الدموية',
      specialty: specMap.cardiology,
      email: 'layla@clinicflow.com',
      password: '123',
      yearsOfExperience: 14,
      rating: 4.9,
      reviewsCount: 265,
      fee: 450,
      location: 'القاهرة، مصر',
      imageUrl: '/doctor-layla.jpg',
      bio: 'متخصصة في تشخيص أمراض القلب، تخطيط القلب بالمجهود، ومتابعة ضغط الدم والسكري.',
      availability: [
        { dayOfWeek: 0, dayName: 'الأحد', startTime: '09:00', endTime: '13:00', slotMinutes: 30 },
        { dayOfWeek: 2, dayName: 'الثلاثاء', startTime: '15:00', endTime: '19:00', slotMinutes: 30 },
        { dayOfWeek: 4, dayName: 'الخميس', startTime: '11:00', endTime: '15:00', slotMinutes: 30 },
      ],
    },
  ]);

  await Doctor.insertMany([{
    name: 'د. طارق عبد الرحمن',
    title: 'استشاري الأمراض الباطنية والصدرية',
    specialty: specMap['internal-medicine'],
    email: 'tariq@clinicflow.com',
    password: '123',
    yearsOfExperience: 13,
    rating: 4.8,
    reviewsCount: 198,
    fee: 380,
    location: 'القاهرة، مصر',
    imageUrl: '/doctor-khaled.jpg',
    bio: 'تشخيص ومتابعة الأمراض الباطنية والصدرية وأمراض الجهاز التنفسي.',
    availability: [
      { dayOfWeek: 0, dayName: 'الأحد', startTime: '09:00', endTime: '13:00', slotMinutes: 30 },
      { dayOfWeek: 2, dayName: 'الثلاثاء', startTime: '15:00', endTime: '19:00', slotMinutes: 30 },
      { dayOfWeek: 4, dayName: 'الخميس', startTime: '11:00', endTime: '15:00', slotMinutes: 30 },
    ],
  }]);

  const today = new Date().toISOString().split('T')[0];
  const s1 = cairoDateTimeToUtc(today, '10:00') || new Date();
  await Booking.create({
    referenceCode: 'CF-2026-0418',
    patientName: 'سارة محمود حسن',
    patientPhone: '01012345678',
    patientEmail: 'sara.hassan@example.com',
    patientAge: 29,
    notes: 'فحص دوري وتنظيف الأسنان',
    doctor: doctors[0]._id,
    specialty: specMap.dentistry,
    slotDate: today,
    slotTime: '10:00',
    fee: 300,
    status: 'Confirmed',
    startsAt: s1,
    reminderAt: new Date(s1.getTime() - 90 * 60 * 1000),
  });

  console.log('Database seeded successfully with 5 specialties, 6 doctors, and sample booking!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
