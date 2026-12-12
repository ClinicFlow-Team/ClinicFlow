const Specialty = require('../models/Specialty');

async function ensureClinicSpecialties() {
  await Specialty.updateOne(
    { slug: 'cardiology', name: 'الباطنية والقلب' },
    {
      $set: {
        name: 'قلب وأوعية دموية',
        enName: 'Cardiology & Vascular Medicine',
        description: 'تشخيص أمراض القلب والأوعية الدموية ومتابعة ضغط الدم وإجراء الفحوصات اللازمة.',
      },
    }
  );
await Specialty.findOneAndUpdate(
  { name: 'باطنة وصدر' },
  {
    $set: {
      slug: 'internal-medicine',
      enName: 'Internal & Chest Medicine',
      icon: 'pulmonology',
      description: 'متابعة الأمراض الباطنية وأمراض الجهاز التنفسي والصدر.',
      isActive: true,
    },
  },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);
}

module.exports = ensureClinicSpecialties;
